import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildBackup, importBackup } from './backup.ts'
import { createTransaction, db, ensureSeed } from './db.ts'

describe('respaldo', () => {
  beforeEach(async () => {
    await db.delete()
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
})
