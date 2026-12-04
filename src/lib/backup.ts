import JSZip from 'jszip'
import { db } from './db.ts'
import { todayISO } from './dates.ts'
import { defaultAvatar } from './glyphs.ts'
import { migrateRecord } from './migrate.ts'
import type { Account, Budget, Category, ChangeLogEntry, FixedExpense, IncomeSource, Rule, Setting, Side, Transaction, Unit } from './types.ts'

export interface BackupData {
  app: 'moem-finance' | 'caja'
  version: 1
  part?: 'todo' | 'lado'
  exportedAt: string
  units: Unit[]
  categories: Category[]
  rules: Rule[]
  budgets: Budget[]
  accounts: Account[]
  sources?: IncomeSource[]
  fixedExpenses?: FixedExpense[]
  transactions: Transaction[]
  settings: Setting[]
  changes: ChangeLogEntry[]
  photos: { id: string; txId: string; file: string }[]
}

export async function buildBackup(side?: Side | null): Promise<{ blob: Blob; filename: string }> {
  const [units, categories, rules, budgets, accounts, allSources, allFixed, allTransactions, settings, changes, allPhotos] = await Promise.all([
    db.units.toArray(),
    db.categories.toArray(),
    db.rules.toArray(),
    db.budgets.toArray(),
    db.accounts.toArray(),
    db.sources.toArray(),
    db.fixedExpenses.toArray(),
    db.transactions.toArray(),
    db.settings.toArray(),
    db.changes.toArray(),
    db.photos.toArray(),
  ])
  const transactions = side ? allTransactions.filter((tx) => tx.side === side) : allTransactions
  const ids = new Set(transactions.map((tx) => tx.id))
  const photos = side ? allPhotos.filter((photo) => ids.has(photo.txId)) : allPhotos
  const data: BackupData = {
    app: 'moem-finance',
    version: 1,
    part: side ? 'lado' : 'todo',
    exportedAt: new Date().toISOString(),
    units,
    categories,
    rules,
    budgets,
    accounts,
    sources: side ? allSources.filter((item) => item.side === side) : allSources,
    fixedExpenses: side ? allFixed.filter((item) => item.side === side) : allFixed,
    transactions,
    settings,
    changes,
    photos: photos.map((photo) => ({ id: photo.id, txId: photo.txId, file: `fotos/${photo.id}.jpg` })),
  }
  const zip = new JSZip()
  zip.file('moem-finance.json', JSON.stringify(data))
  for (const photo of photos) zip.file(`fotos/${photo.id}.jpg`, photo.blob)
  const blob = await zip.generateAsync({ type: 'blob' })
  return { blob, filename: `moem-finance-backup-${side ? `${side}-` : ''}${todayISO()}.zip` }
}

function asArray<T>(value: unknown): T[] {
  if (!Array.isArray(value)) throw new Error('backup-incomplete')
  return value as T[]
}

export async function importBackup(file: Blob): Promise<{ transactions: number; photos: number }> {
  const zip = await JSZip.loadAsync(file)
  const jsonFile = zip.file('moem-finance.json') ?? zip.file('caja.json')
  if (!jsonFile) throw new Error('backup-file')
  const parsed = JSON.parse(await jsonFile.async('string')) as Partial<BackupData>
  if ((parsed.app !== 'moem-finance' && parsed.app !== 'caja') || parsed.version !== 1) throw new Error('backup-version')
  const units = asArray<Unit>(parsed.units)
  const categories = asArray<Category>(parsed.categories).map((category) => {
    const avatar = defaultAvatar(category.id)
    return { ...category, icon: category.icon || avatar.icon, color: category.color || avatar.color }
  })
  const rules = asArray<Rule>(parsed.rules)
  const budgets = asArray<Budget>(parsed.budgets)
  const accounts = asArray<Account>(parsed.accounts)
  const sources = (Array.isArray(parsed.sources) ? parsed.sources : []).map((source) => ({ ...source, icon: source.icon || 'dollar', color: source.color || '#2EB84B' }))
  const fixedExpenses = (Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses : []).map((item) => {
    const avatar = defaultAvatar(item.categoryId)
    return { ...item, icon: item.icon || avatar.icon, color: item.color || avatar.color }
  })
  const transactions = asArray<Transaction>(parsed.transactions)
  const settings = asArray<Setting>(parsed.settings)
  const changes = asArray<ChangeLogEntry>(parsed.changes ?? [])
  const photoMeta = asArray<{ id: string; txId: string; file: string }>(parsed.photos)
  const photoRows: { id: string; txId: string; blob: Blob; createdAt: number }[] = []
  for (const meta of photoMeta) {
    const entry = zip.file(meta.file)
    if (!entry) continue
    const blob = await entry.async('blob')
    photoRows.push({ id: meta.id, txId: meta.txId, blob: blob.slice(0, blob.size, 'image/jpeg'), createdAt: Date.now() })
  }
  const counts = new Map<string, number>()
  for (const photo of photoRows) counts.set(photo.txId, (counts.get(photo.txId) ?? 0) + 1)
  for (const tx of transactions) {
    const next = migrateRecord(tx)
    tx.side = next.side
    tx.unitId = next.unitId
    tx.categoryId = next.categoryId
    tx.photoCount = counts.get(tx.id) ?? 0
  }
  if (!settings.some((item) => item.key === 'seeded')) settings.push({ key: 'seeded', value: '1' })
  if (parsed.part === 'lado') {
    await db.transaction('rw', [db.transactions, db.photos, db.sources, db.fixedExpenses, db.changes], async () => {
      for (const tx of transactions) await db.transactions.put(tx)
      for (const photo of photoRows) await db.photos.put(photo)
      for (const source of sources) await db.sources.put(source)
      for (const item of fixedExpenses) await db.fixedExpenses.put(item)
      await db.changes.add({ at: Date.now(), entity: 'database', op: 'put', id: 'import-lado' })
    })
    return { transactions: transactions.length, photos: photoRows.length }
  }

  await db.transaction('rw', [db.units, db.categories, db.rules, db.budgets, db.accounts, db.sources, db.fixedExpenses, db.transactions, db.photos, db.settings, db.changes], async () => {
    await Promise.all([
      db.units.clear(),
      db.categories.clear(),
      db.rules.clear(),
      db.budgets.clear(),
      db.accounts.clear(),
      db.sources.clear(),
      db.fixedExpenses.clear(),
      db.transactions.clear(),
      db.photos.clear(),
      db.settings.clear(),
      db.changes.clear(),
    ])
    if (units.length) await db.units.bulkAdd(units)
    if (categories.length) await db.categories.bulkAdd(categories)
    if (rules.length) await db.rules.bulkAdd(rules)
    if (budgets.length) await db.budgets.bulkAdd(budgets)
    if (accounts.length) await db.accounts.bulkAdd(accounts)
    if (sources.length) await db.sources.bulkAdd(sources)
    if (fixedExpenses.length) await db.fixedExpenses.bulkAdd(fixedExpenses)
    if (transactions.length) await db.transactions.bulkAdd(transactions)
    if (photoRows.length) await db.photos.bulkAdd(photoRows)
    await db.settings.bulkAdd(settings)
    if (changes.length) await db.changes.bulkAdd(changes)
    await db.changes.add({ at: Date.now(), entity: 'database', op: 'replace', id: 'import' })
  })
  return { transactions: transactions.length, photos: photoRows.length }
}
