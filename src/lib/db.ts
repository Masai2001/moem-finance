import Dexie, { type Table } from 'dexie'
import { SEED_ACCOUNTS, SEED_CATEGORIES, SEED_RULES, SEED_UNITS } from './seed.ts'
import { planLearning } from './suggest.ts'
import { normalize } from './text.ts'
import type {
  Account,
  Budget,
  Category,
  ChangeLogEntry,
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

  constructor() {
    super('caja')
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
  }
}

export const db = new FinanceDB()

let seeding: Promise<void> | null = null

async function log(entry: Omit<ChangeLogEntry, 'seq' | 'at'>): Promise<void> {
  await db.changes.add({ ...entry, at: Date.now() })
}

export function ensureSeed(): Promise<void> {
  if (!seeding) {
    seeding = seedInner().catch((error: unknown) => {
      seeding = null
      throw error
    })
  }
  return seeding
}

async function seedInner(): Promise<void> {
  const existing = await db.settings.get('seeded')
  if (existing) return
  const count = await db.units.count()
  if (count > 0) {
    await db.settings.put({ key: 'seeded', value: '1' })
    return
  }
  await db.transaction('rw', db.units, db.categories, db.rules, db.accounts, db.settings, async () => {
    const again = await db.settings.get('seeded')
    if (again) return
    await db.units.bulkAdd(SEED_UNITS)
    await db.categories.bulkAdd(SEED_CATEGORIES)
    await db.rules.bulkAdd(SEED_RULES)
    await db.accounts.bulkAdd(SEED_ACCOUNTS)
    await db.settings.put({ key: 'seeded', value: '1' })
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
  await db.settings.put({ key: 'lastUnitId', value: input.unitId })
  await db.settings.put({ key: 'lastType', value: input.type })
  await db.settings.put({ key: 'lastAccount', value: input.account })
}

async function applyLearning(input: TxInput): Promise<void> {
  const rules = await db.rules.toArray()
  const categories = await db.categories.toArray()
  const plan = planLearning(input.merchant, input.type, input.categoryId, input.unitId, rules, categories)
  const id = `learn:${input.type}:${normalize(input.merchant)}`
  if (plan === 'delete') {
    await db.rules.delete(id)
    await log({ entity: 'rule', op: 'delete', id })
  } else if (plan === 'upsert') {
    await db.rules.put({
      id,
      pattern: input.merchant.trim(),
      categoryId: input.categoryId,
      unitId: input.unitId,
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
