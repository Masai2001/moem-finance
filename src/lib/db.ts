import Dexie, { type Table } from 'dexie'
import { defaultAvatar } from './glyphs.ts'
import { phraseKey } from './i18n.ts'
import { migrateRecord } from './migrate.ts'
import { RETIRED_CATEGORY_IDS, SEED_ACCOUNTS, SEED_CATEGORIES, SEED_RULES, SEED_UNITS } from './seed.ts'
import { planLearning, ruleSide } from './suggest.ts'
import { normalize } from './text.ts'
import type {
  Account,
  Budget,
  Category,
  ChangeLogEntry,
  FixedExpense,
  IncomeSource,
  PhotoRecord,
  Rule,
  Setting,
  Transaction,
  TxInput,
  Unit,
} from './types.ts'

export class FinanceDB extends Dexie {
  transactions!: Table<Transaction, string>
  photos!: Table<PhotoRecord, string>
  units!: Table<Unit, string>
  categories!: Table<Category, string>
  rules!: Table<Rule, string>
  budgets!: Table<Budget, string>
  accounts!: Table<Account, string>
  settings!: Table<Setting, string>
  changes!: Table<ChangeLogEntry, number>
  sources!: Table<IncomeSource, string>
  fixedExpenses!: Table<FixedExpense, string>

  constructor() {
    super('moem-finance')
    this.version(1).stores({
      transactions: 'id, date, unitId, categoryId, type, demo',
      photos: 'id, txId',
      units: 'id, sort',
      categories: 'id, type, sort',
      rules: 'id, source, categoryId',
      budgets: 'id, month, categoryId',
      accounts: 'name',
      settings: 'key',
      changes: '++seq, at, entity',
    })
    this.version(2).stores({
      transactions: 'id, date, unitId, categoryId, type, demo, side',
    }).upgrade(async (trans) => {
      await trans.table('transactions').toCollection().modify((row: Transaction) => {
        const next = migrateRecord(row)
        row.side = next.side
        row.unitId = next.unitId
        row.categoryId = next.categoryId
      })
      await trans.table('rules').toCollection().modify((rule: Rule) => {
        const side = ruleSide(rule)
        rule.side = side
        rule.unitId = side === 'personal' ? null : rule.unitId
        rule.categoryId = migrateRecord({ unitId: rule.unitId, side, categoryId: rule.categoryId }).categoryId
      })
      await trans.table('budgets').toCollection().modify((budget: Budget) => {
        const next = remapBudgetCategory(budget.categoryId)
        if (next !== budget.categoryId) budget.categoryId = next
      })
    })
    this.version(3).stores({
      transactions: 'id, date, unitId, categoryId, type, demo, side, sourceId, fixedId',
      photos: 'id, txId',
      units: 'id, sort',
      categories: 'id, type, sort',
      rules: 'id, source, categoryId',
      budgets: 'id, month, categoryId',
      accounts: 'name',
      settings: 'key',
      changes: '++seq, at, entity',
      sources: 'id, sort, archived',
      fixedExpenses: 'id, sort, archived, side',
    })
    this.version(4).stores({
      transactions: 'id, date, unitId, categoryId, type, demo, side, sourceId, fixedId',
      photos: 'id, txId',
      units: 'id, sort',
      categories: 'id, type, sort',
      rules: 'id, source, categoryId',
      budgets: 'id, month, categoryId',
      accounts: 'name',
      settings: 'key',
      changes: '++seq, at, entity',
      sources: 'id, sort, archived',
      fixedExpenses: 'id, sort, archived, side',
    }).upgrade(async (trans) => {
      await trans.table('categories').toCollection().modify((row: Category) => {
        const avatar = defaultAvatar(row.id)
        if (!row.icon) row.icon = avatar.icon
        if (!row.color) row.color = avatar.color
      })
      await trans.table('sources').toCollection().modify((row: IncomeSource) => {
        if (!row.icon) row.icon = 'dollar'
        if (!row.color) row.color = '#2EB84B'
      })
      await trans.table('fixedExpenses').toCollection().modify((row: FixedExpense) => {
        const avatar = defaultAvatar(row.categoryId)
        if (!row.icon) row.icon = avatar.icon
        if (!row.color) row.color = avatar.color
      })
    })
  }
}

export const db = new FinanceDB()

let seeding: Promise<void> | null = null

function remapBudgetCategory(categoryId: string): string {
  if (categoryId === 'trabajos') return 'pago-cliente'
  if (categoryId === 'creadores') return 'subcontratistas'
  if (categoryId === 'otros-ingresos') return 'otros-ingreso-personal'
  return categoryId
}

async function log(entry: Omit<ChangeLogEntry, 'seq' | 'at'>): Promise<void> {
  await db.changes.add({ ...entry, at: Date.now() })
}

export function ensureSeed(): Promise<void> {
  if (!seeding) {
    seeding = seedInner().finally(() => {
      seeding = null
    })
  }
  return seeding
}

async function seedInner(): Promise<void> {
  await adoptLegacyDatabase()
  const existing = await db.settings.get('seeded')
  if (!existing) {
    const units = await db.units.count()
    const txs = await db.transactions.count()
    if (units === 0 && txs === 0) {
      await db.transaction('rw', db.units, db.categories, db.rules, db.accounts, db.settings, async () => {
        const again = await db.settings.get('seeded')
        if (again) return
        await db.units.bulkAdd(SEED_UNITS)
        await db.categories.bulkAdd(SEED_CATEGORIES)
        await db.rules.bulkAdd(SEED_RULES)
        await db.accounts.bulkAdd(SEED_ACCOUNTS)
        await db.settings.put({ key: 'seeded', value: '1' })
        await db.settings.put({ key: 'catalog-v2', value: '1' })
      })
      return
    }
    await db.settings.put({ key: 'seeded', value: '1' })
  }
  if (!(await db.settings.get('catalog-v2'))) await applyCatalogV2()
  await tagDemoLabels()
}

async function adoptLegacyDatabase(): Promise<void> {
  const legacyName = 'caja'
  if (!(await Dexie.exists(legacyName))) return
  if ((await db.transactions.count()) > 0 || (await db.units.count()) > 0) return
  const legacy = new Dexie(legacyName)
  legacy.version(1).stores({
    transactions: 'id, date, unitId, categoryId, type, demo',
    photos: 'id, txId',
    units: 'id, sort',
    categories: 'id, type, sort',
    rules: 'id, source, categoryId',
    budgets: 'id, month, categoryId',
    accounts: 'name',
    settings: 'key',
    changes: '++seq, at, entity',
  })
  legacy.version(2).stores({
    transactions: 'id, date, unitId, categoryId, type, demo, side',
  })
  await legacy.open()
  const transactions = await legacy.table('transactions').toArray()
  const photos = await legacy.table('photos').toArray()
  const units = await legacy.table('units').toArray()
  const categories = await legacy.table('categories').toArray()
  const rules = await legacy.table('rules').toArray()
  const budgets = await legacy.table('budgets').toArray()
  const accounts = await legacy.table('accounts').toArray()
  const settings = await legacy.table('settings').toArray()
  const changes = await legacy.table('changes').toArray()
  legacy.close()
  await db.transaction('rw', [db.transactions, db.photos, db.units, db.categories, db.rules, db.budgets, db.accounts, db.settings, db.changes], async () => {
    if ((await db.transactions.count()) > 0 || (await db.units.count()) > 0) return
    if (units.length) await db.units.bulkAdd(units)
    if (categories.length) await db.categories.bulkAdd(categories)
    if (rules.length) await db.rules.bulkAdd(rules)
    if (budgets.length) await db.budgets.bulkAdd(budgets)
    if (accounts.length) await db.accounts.bulkAdd(accounts)
    if (transactions.length) await db.transactions.bulkAdd(transactions)
    if (photos.length) await db.photos.bulkAdd(photos)
    if (settings.length) await db.settings.bulkAdd(settings)
    if (changes.length) await db.changes.bulkAdd(changes)
  })
  if ((await db.transactions.count()) === transactions.length) await Dexie.delete(legacyName)
}

async function tagDemoLabels(): Promise<void> {
  const txs = await db.transactions.filter((tx) => tx.demo === 1).toArray()
  for (const tx of txs) {
    const labelKey = phraseKey(tx.merchant)
    const notesKey = tx.notes ? phraseKey(tx.notes) : null
    if ((labelKey && tx.labelKey !== labelKey) || (notesKey && tx.notesKey !== notesKey)) {
      await db.transactions.update(tx.id, {
        labelKey: labelKey ?? tx.labelKey,
        notesKey: notesKey ?? tx.notesKey,
      })
    }
  }
}

async function applyCatalogV2(): Promise<void> {
  await db.transaction('rw', [db.transactions, db.units, db.categories, db.rules, db.budgets, db.settings, db.changes], async () => {
    const txs = await db.transactions.toArray()
    for (const tx of txs) {
      const next = migrateRecord(tx)
      if (tx.side !== next.side || tx.unitId !== next.unitId || tx.categoryId !== next.categoryId) {
        await db.transactions.update(tx.id, next)
      }
    }
    await db.categories.bulkPut(SEED_CATEGORIES)
    for (const id of RETIRED_CATEGORY_IDS) {
      if (await db.categories.get(id)) await db.categories.update(id, { archived: 1 })
    }
    for (const unit of SEED_UNITS) {
      const current = await db.units.get(unit.id)
      if (!current) await db.units.add(unit)
      else await db.units.update(unit.id, { name: unit.name, shortName: unit.shortName, kind: 'negocio', archived: 0 })
    }
    if (await db.units.get('personal')) await db.units.update('personal', { archived: 1, kind: 'personal' })
    const rules = await db.rules.toArray()
    for (const rule of rules) {
      if (rule.source === 'sistema') continue
      const side = ruleSide(rule)
      const categoryId = migrateRecord({ unitId: rule.unitId, side, categoryId: rule.categoryId }).categoryId
      await db.rules.update(rule.id, { side, categoryId, unitId: side === 'personal' ? null : rule.unitId })
    }
    await db.rules.bulkPut(SEED_RULES)
    const budgets = await db.budgets.toArray()
    for (const budget of budgets) {
      const categoryId = remapBudgetCategory(budget.categoryId)
      if (categoryId !== budget.categoryId) await db.budgets.update(budget.id, { categoryId })
    }
    await db.settings.put({ key: 'catalog-v2', value: '1' })
    await db.changes.add({ at: Date.now(), entity: 'database', op: 'replace', id: 'catalog-v2' })
  })
}

function cleanInput(input: TxInput): TxInput {
  return {
    ...input,
    merchant: input.merchant.trim().slice(0, 80),
    account: input.account.trim().slice(0, 40),
    notes: input.notes.trim().slice(0, 500),
  }
}

async function rememberUse(input: TxInput, now: number): Promise<void> {
  if (input.account) await db.accounts.put({ name: input.account, lastUsed: now })
  if (input.unitId) await db.settings.put({ key: 'lastUnitId', value: input.unitId })
  await db.settings.put({ key: 'lastType', value: input.type })
  await db.settings.put({ key: 'side', value: input.side })
  await db.settings.put({ key: `lastCategory:${input.side}:${input.type}`, value: input.categoryId })
  await db.settings.put({ key: 'lastAccount', value: input.account })
}

async function applyLearning(input: TxInput): Promise<void> {
  const rules = await db.rules.toArray()
  const categories = await db.categories.toArray()
  const plan = planLearning(input.merchant, input.type, input.categoryId, input.unitId, rules, categories, input.side)
  const id = `learn:${input.side}:${input.type}:${normalize(input.merchant)}`
  if (plan === 'delete') {
    await db.rules.delete(id)
    await log({ entity: 'rule', op: 'delete', id })
  } else if (plan === 'upsert') {
    await db.rules.put({
      id,
      pattern: input.merchant.trim(),
      categoryId: input.categoryId,
      unitId: input.side === 'personal' ? null : input.unitId,
      side: input.side,
      type: input.type,
      source: 'aprendida',
    })
    await log({ entity: 'rule', op: 'put', id })
  }
}

export async function createTransaction(input: TxInput, photos: Blob[]): Promise<string> {
  const id = crypto.randomUUID()
  const now = Date.now()
  const clean = cleanInput(input)
  await db.transaction('rw', [db.transactions, db.photos, db.accounts, db.settings, db.rules, db.categories, db.changes], async () => {
    await db.transactions.add({
      ...clean,
      id,
      photoCount: photos.length,
      demo: 0,
      createdAt: now,
      updatedAt: now,
    })
    for (const blob of photos) {
      const photoId = crypto.randomUUID()
      await db.photos.add({ id: photoId, txId: id, blob, createdAt: now })
      await log({ entity: 'photo', op: 'put', id: photoId })
    }
    await rememberUse(clean, now)
    await applyLearning(clean)
    await log({ entity: 'transaction', op: 'put', id })
  })
  return id
}

export async function updateTransaction(id: string, input: TxInput, add: Blob[], removeIds: string[]): Promise<void> {
  const now = Date.now()
  const clean = cleanInput(input)
  await db.transaction('rw', [db.transactions, db.photos, db.accounts, db.settings, db.rules, db.categories, db.changes], async () => {
    const current = await db.transactions.get(id)
    if (!current) throw new Error('missing')
    for (const photoId of removeIds) {
      await db.photos.delete(photoId)
      await log({ entity: 'photo', op: 'delete', id: photoId })
    }
    for (const blob of add) {
      const photoId = crypto.randomUUID()
      await db.photos.add({ id: photoId, txId: id, blob, createdAt: now })
      await log({ entity: 'photo', op: 'put', id: photoId })
    }
    const photoCount = await db.photos.where('txId').equals(id).count()
    await db.transactions.update(id, { ...clean, photoCount, demo: 0, updatedAt: now })
    await rememberUse(clean, now)
    await applyLearning(clean)
    await log({ entity: 'transaction', op: 'put', id })
  })
}

export async function deleteTransaction(id: string): Promise<void> {
  await db.transaction('rw', db.transactions, db.photos, db.changes, async () => {
    const photos = await db.photos.where('txId').equals(id).toArray()
    await db.photos.bulkDelete(photos.map((photo) => photo.id))
    for (const photo of photos) await log({ entity: 'photo', op: 'delete', id: photo.id })
    await db.transactions.delete(id)
    await log({ entity: 'transaction', op: 'delete', id })
  })
}

export async function addPhotoToTransaction(txId: string, blob: Blob): Promise<void> {
  const now = Date.now()
  await db.transaction('rw', db.transactions, db.photos, db.changes, async () => {
    const photoId = crypto.randomUUID()
    await db.photos.add({ id: photoId, txId, blob, createdAt: now })
    const photoCount = await db.photos.where('txId').equals(txId).count()
    await db.transactions.update(txId, { photoCount, updatedAt: now })
    await log({ entity: 'photo', op: 'put', id: photoId })
    await log({ entity: 'transaction', op: 'put', id: txId })
  })
}

export async function saveSource(source: IncomeSource): Promise<void> {
  await db.transaction('rw', db.sources, db.changes, async () => {
    await db.sources.put(source)
    await log({ entity: 'source', op: 'put', id: source.id })
  })
}

export async function saveFixedExpense(item: FixedExpense): Promise<void> {
  await db.transaction('rw', db.fixedExpenses, db.changes, async () => {
    await db.fixedExpenses.put(item)
    await log({ entity: 'fixed', op: 'put', id: item.id })
  })
}

export async function saveRule(rule: Rule): Promise<void> {
  await db.transaction('rw', db.rules, db.changes, async () => {
    await db.rules.put(rule)
    await log({ entity: 'rule', op: 'put', id: rule.id })
  })
}

export async function deleteRule(id: string): Promise<void> {
  await db.transaction('rw', db.rules, db.changes, async () => {
    await db.rules.delete(id)
    await log({ entity: 'rule', op: 'delete', id })
  })
}

export async function restoreSystemRules(): Promise<void> {
  await db.transaction('rw', db.rules, db.changes, async () => {
    await db.rules.bulkPut(SEED_RULES)
    await log({ entity: 'rule', op: 'replace', id: 'sistema' })
  })
}

export async function saveUnit(unit: Unit): Promise<void> {
  await db.transaction('rw', db.units, db.changes, async () => {
    await db.units.put(unit)
    await log({ entity: 'unit', op: 'put', id: unit.id })
  })
}

export async function saveCategory(category: Category): Promise<void> {
  await db.transaction('rw', db.categories, db.changes, async () => {
    await db.categories.put(category)
    await log({ entity: 'category', op: 'put', id: category.id })
  })
}

export async function saveBudget(budget: Budget | null, id: string): Promise<void> {
  await db.transaction('rw', db.budgets, db.changes, async () => {
    if (!budget) {
      await db.budgets.delete(id)
      await log({ entity: 'budget', op: 'delete', id })
    } else {
      await db.budgets.put(budget)
      await log({ entity: 'budget', op: 'put', id: budget.id })
    }
  })
}

export async function clearTransactions(): Promise<void> {
  await db.transaction('rw', db.transactions, db.photos, db.budgets, db.rules, db.changes, async () => {
    await db.transactions.clear()
    await db.photos.clear()
    await db.budgets.clear()
    await db.rules.where('source').equals('aprendida').delete()
    await log({ entity: 'transactions', op: 'replace', id: '*' })
  })
}

export async function holdStorage(): Promise<void> {
  try {
    await navigator.storage?.persist?.()
  } catch {
    // El navegador decide si conserva los datos.
  }
}

export function isQuotaError(error: unknown): boolean {
  return error instanceof DOMException && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
}
