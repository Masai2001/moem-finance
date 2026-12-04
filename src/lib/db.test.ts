import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildBackup, importBackup } from './backup.ts'
import { createTransaction, db, ensureSeed, saveSource } from './db.ts'

describe('respaldo', () => {
  beforeEach(async () => {
    await db.delete()
    await Dexie.delete('caja')
    await db.open()
  })

  it('guarda y restaura un movimiento con foto', async () => {
    await ensureSeed()
    const blob = new Blob(['foto'], { type: 'image/jpeg' })
    await createTransaction({
      type: 'gasto',
      amountCents: 8642,
      merchant: 'Home Depot',
      categoryId: 'materiales',
      side: 'negocio',
      unitId: 'handyman',
      date: '2026-11-28',
      account: 'Citi',
      notes: 'Tornillos',
    }, [blob])
    const backup = await buildBackup()
    await db.transactions.clear()
    await db.photos.clear()
    const result = await importBackup(backup.blob)
    expect(result.transactions).toBe(1)
    expect(result.photos).toBe(1)
    const txs = await db.transactions.toArray()
    expect(txs[0]?.merchant).toBe('Home Depot')
    expect(txs[0]?.photoCount).toBe(1)
    expect(await db.photos.count()).toBe(1)
    const learned = await db.rules.get('learn:gasto:home depot')
    expect(learned).toBeUndefined()
  })

  it('migra datos viejos de unidad a lado sin perderlos', async () => {
    await db.delete()
    const legacy = new Dexie('moem-finance')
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
    await legacy.open()
    await legacy.table('units').bulkAdd([
      { id: 'personal', name: 'Personal', shortName: 'Personal', kind: 'personal', color: '#111', archived: 0, sort: 0 },
      { id: 'handyman', name: 'Handyman', shortName: 'Handyman', kind: 'negocio', color: '#222', archived: 0, sort: 1 },
      { id: 'tiktok', name: 'TikTok', shortName: 'TikTok', kind: 'negocio', color: '#333', archived: 0, sort: 2 },
    ])
    await legacy.table('transactions').bulkAdd([
      { id: 'p1', type: 'gasto', amountCents: 100, merchant: 'Publix', categoryId: 'supermercado', unitId: 'personal', date: '2026-11-01', account: 'Varo', notes: 'se queda', photoCount: 0, demo: 0, createdAt: 1, updatedAt: 1 },
      { id: 'h1', type: 'gasto', amountCents: 200, merchant: 'Home Depot', categoryId: 'materiales', unitId: 'handyman', date: '2026-11-02', account: 'Citi', notes: '', photoCount: 0, demo: 0, createdAt: 2, updatedAt: 2 },
      { id: 't1', type: 'ingreso', amountCents: 300, merchant: 'Marca', categoryId: 'trabajos', unitId: 'tiktok', date: '2026-11-03', account: 'Schwab', notes: 'no borrar', photoCount: 1, demo: 0, createdAt: 3, updatedAt: 3 },
    ])
    await legacy.table('photos').add({ id: 'ph1', txId: 't1', blob: new Blob(['x']), createdAt: 3 })
    await legacy.table('settings').put({ key: 'seeded', value: '1' })
    legacy.close()
    await db.open()
    await ensureSeed()
    const txs = await db.transactions.toArray()
    expect(txs).toHaveLength(3)
    expect(txs.find((tx) => tx.id === 'p1')).toMatchObject({ side: 'personal', unitId: null, categoryId: 'supermercado', notes: 'se queda' })
    expect(txs.find((tx) => tx.id === 'h1')).toMatchObject({ side: 'negocio', unitId: 'handyman', categoryId: 'materiales' })
    expect(txs.find((tx) => tx.id === 't1')).toMatchObject({ side: 'negocio', unitId: 'tiktok', categoryId: 'pago-tiktok', notes: 'no borrar' })
    expect(await db.photos.count()).toBe(1)
    expect((await db.units.get('personal'))?.archived).toBe(1)
    expect(await db.categories.get('pago-cliente')).toBeTruthy()
    expect((await db.categories.get('gasolina'))?.name).toBe('Gasolina/Millaje')
  })

  it('copia la base vieja llamada caja sin perder movimientos', async () => {
    await db.delete()
    const legacy = new Dexie('caja')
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
    await legacy.open()
    await legacy.table('transactions').add({
      id: 'old1', type: 'gasto', amountCents: 500, merchant: 'Publix', categoryId: 'supermercado', unitId: 'personal', date: '2026-11-01', account: 'Varo', notes: 'sigue', photoCount: 0, demo: 0, createdAt: 1, updatedAt: 1,
    })
    await legacy.table('settings').put({ key: 'seeded', value: '1' })
    legacy.close()
    await db.open()
    await ensureSeed()
    const tx = await db.transactions.get('old1')
    expect(tx?.side).toBe('personal')
    expect(tx?.notes).toBe('sigue')
    expect(await Dexie.exists('caja')).toBe(false)
  })

  it('pasa a la versión 3 sin borrar movimientos, fotos ni el lado', async () => {
    await db.delete()
    const legacy = new Dexie('moem-finance')
    legacy.version(2).stores({
      transactions: 'id, date, unitId, categoryId, type, demo, side',
      photos: 'id, txId',
      units: 'id, sort',
      categories: 'id, type, sort',
      rules: 'id, source, categoryId',
      budgets: 'id, month, categoryId',
      accounts: 'name',
      settings: 'key',
      changes: '++seq, at, entity',
    })
    await legacy.open()
    await legacy.table('transactions').add({
      id: 'keep', type: 'ingreso', amountCents: 5000, merchant: 'Rodie', categoryId: 'salario', side: 'personal', unitId: null, date: '2026-11-04', account: 'Navy Federal', notes: 'sigue', photoCount: 1, demo: 0, createdAt: 1, updatedAt: 1,
    })
    await legacy.table('photos').add({ id: 'ph', txId: 'keep', blob: new Blob(['z']), createdAt: 1 })
    legacy.close()
    await db.open()
    const tx = await db.transactions.get('keep')
    expect(tx?.notes).toBe('sigue')
    expect(tx?.side).toBe('personal')
    expect(tx?.categoryId).toBe('salario')
    expect(await db.photos.count()).toBe(1)
    expect(await db.sources.count()).toBe(0)
    expect(await db.fixedExpenses.count()).toBe(0)
  })

  it('asigna dibujo y color en la versión 4 sin tocar el movimiento', async () => {
    await db.delete()
    const legacy = new Dexie('moem-finance')
    legacy.version(3).stores({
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
    await legacy.open()
    await legacy.table('categories').add({ id: 'comida', name: 'Comida', type: 'gasto', scope: 'personal', archived: 0, sort: 0 })
    await legacy.table('sources').add({ id: 'rodie', name: 'Rodie', amountCents: null, frequency: null, side: 'personal', archived: 0, sort: 0, createdAt: 1 })
    await legacy.table('fixedExpenses').add({ id: 'renta', name: 'Renta', amountCents: 100, categoryId: 'vivienda', side: 'personal', unitId: null, frequency: 'mensual', dueDay: 1, dueMonth: null, anchor: null, archived: 0, sort: 0, createdAt: 1 })
    await legacy.table('transactions').add({ id: 'keep', type: 'gasto', amountCents: 100, merchant: 'Publix', categoryId: 'comida', side: 'personal', unitId: null, date: '2026-11-01', account: '', notes: 'vive', photoCount: 0, demo: 0, createdAt: 1, updatedAt: 1 })
    legacy.close()
    await db.open()
    expect((await db.categories.get('comida'))?.icon).toBe('food')
    expect((await db.categories.get('comida'))?.color).toBe('#E85D4C')
    expect((await db.sources.get('rodie'))?.icon).toBe('dollar')
    expect((await db.sources.get('rodie'))?.color).toBe('#2EB84B')
    expect((await db.fixedExpenses.get('renta'))?.icon).toBe('home')
    expect((await db.transactions.get('keep'))?.notes).toBe('vive')
    expect((await db.transactions.get('keep'))?.icon ?? null).toBeNull()
  })

  it('incluye icono y color en el respaldo y rellena los viejos', async () => {
    await ensureSeed()
    await saveSource({ id: 'rodie', name: 'Rodie', amountCents: 100, frequency: 'mensual', side: 'personal', archived: 0, sort: 0, createdAt: 1, icon: 'briefcase', color: '#1D4E89' })
    const backup = await buildBackup()
    await db.sources.clear()
    await db.categories.clear()
    await importBackup(backup.blob)
    expect((await db.sources.get('rodie'))?.color).toBe('#1D4E89')
    expect((await db.categories.get('supermercado'))?.icon).toBe('cart')
  })
})
