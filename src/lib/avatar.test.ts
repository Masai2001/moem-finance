import { describe, expect, it } from 'vitest'
import { categoryAvatar, resolveAvatar } from './avatar.ts'
import { GLYPH_IDS, PALETTE, defaultAvatar, iconInk } from './glyphs.ts'
import type { Category, FixedExpense, IncomeSource, Transaction } from './types.ts'

describe('avatares', () => {
  it('tiene una biblioteca local y una paleta distinguible', () => {
    expect(GLYPH_IDS.length).toBeGreaterThanOrEqual(40)
    expect(PALETTE.length).toBeGreaterThanOrEqual(16)
    expect(PALETTE).toContain('#2EB84B')
    expect(new Set(PALETTE).size).toBe(PALETTE.length)
    expect(iconInk('#2EB84B')).toBe('#FFFFFF')
    expect(iconInk('#E6B325')).toBe('#0A0A0A')
  })

  it('prioriza el dibujo del movimiento, luego la fuente o el fijo, luego la categoría', () => {
    const category = { id: 'comida', name: 'Comida', type: 'gasto', scope: 'personal', archived: 0, sort: 0, icon: 'food', color: '#E85D4C' } satisfies Category
    const source = { id: 'rodie', name: 'Rodie', amountCents: null, frequency: null, side: 'personal', archived: 0, sort: 0, createdAt: 1, icon: 'briefcase', color: '#1D4E89' } satisfies IncomeSource
    const bill = { id: 'renta', name: 'Renta', amountCents: 100, categoryId: 'vivienda', side: 'personal', unitId: null, frequency: 'mensual', dueDay: 1, dueMonth: null, anchor: null, archived: 0, sort: 0, createdAt: 1, icon: 'home', color: '#1D4E89' } satisfies FixedExpense
    const base = { id: 'tx', type: 'ingreso', amountCents: 1, merchant: '', categoryId: 'comida', side: 'personal', unitId: null, date: '2026-11-01', account: '', notes: '', photoCount: 0, demo: 0, createdAt: 1, updatedAt: 1 } satisfies Transaction
    expect(resolveAvatar({ ...base, sourceId: 'rodie' }, [category], [source], [bill])).toEqual({ icon: 'briefcase', color: '#1D4E89' })
    expect(resolveAvatar({ ...base, type: 'gasto', fixedId: 'renta', categoryId: 'vivienda' }, [category], [source], [bill])).toEqual({ icon: 'home', color: '#1D4E89' })
    expect(resolveAvatar({ ...base, icon: 'gift', color: '#7C5CBF', sourceId: 'rodie' }, [category], [source], [bill])).toEqual({ icon: 'gift', color: '#7C5CBF' })
    expect(resolveAvatar({ ...base, sourceId: null }, [category], [source], [bill])).toEqual({ icon: 'food', color: '#E85D4C' })
    expect(categoryAvatar(undefined, 'pago-tiktok').icon).toBe('camera')
    expect(defaultAvatar('desconocida').color).toBe('#2EB84B')
  })
})
