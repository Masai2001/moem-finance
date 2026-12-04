import { describe, expect, it } from 'vitest'
import { migrateRecord } from './migrate.ts'

describe('migración de lado', () => {
  it('manda la unidad Personal al lado personal, sin unidad', () => {
    expect(migrateRecord({ unitId: 'personal', categoryId: 'supermercado' })).toEqual({
      side: 'personal',
      unitId: null,
      categoryId: 'supermercado',
    })
  })

  it('manda Handyman y TikTok al lado negocio y conserva la unidad', () => {
    expect(migrateRecord({ unitId: 'handyman', categoryId: 'materiales' })).toEqual({
      side: 'negocio',
      unitId: 'handyman',
      categoryId: 'materiales',
    })
    expect(migrateRecord({ unitId: 'tiktok', categoryId: 'trabajos' })).toEqual({
      side: 'negocio',
      unitId: 'tiktok',
      categoryId: 'pago-tiktok',
    })
  })

  it('no borra notas ni cambia un registro que ya tiene lado', () => {
    expect(migrateRecord({ side: 'negocio', unitId: 'handyman', categoryId: 'materiales' }).side).toBe('negocio')
    expect(migrateRecord({ side: 'personal', unitId: 'handyman', categoryId: 'comida' })).toEqual({
      side: 'personal',
      unitId: null,
      categoryId: 'comida',
    })
  })
})
