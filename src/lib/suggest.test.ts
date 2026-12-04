import { describe, expect, it } from 'vitest'
import { SEED_RULES } from './seed.ts'
import { planLearning, suggest } from './suggest.ts'
import type { Rule } from './types.ts'

describe('categorías', () => {
  it('manda Home Depot, Lowe\'s, gasolineras y Publix a su lugar', () => {
    expect(suggest('Home Depot #4521', 'gasto', SEED_RULES)?.categoryId).toBe('materiales')
    expect(suggest('Home Depot #4521', 'gasto', SEED_RULES)?.side).toBe('negocio')
    expect(suggest('Home Depot', 'gasto', SEED_RULES, undefined, 'personal')).toBeNull()
    expect(suggest('Publix', 'gasto', SEED_RULES, undefined, 'negocio')).toBeNull()
    expect(suggest("Lowe's", 'gasto', SEED_RULES)?.unitId).toBe('handyman')
    expect(suggest('Wawa', 'gasto', SEED_RULES)?.categoryId).toBe('gasolina')
    expect(suggest('RaceTrac', 'gasto', SEED_RULES)?.categoryId).toBe('gasolina')
    expect(suggest('RaceTrap', 'gasto', SEED_RULES)?.categoryId).toBe('gasolina')
    expect(suggest('Shell', 'gasto', SEED_RULES)?.categoryId).toBe('gasolina')
    expect(suggest('Publix', 'gasto', SEED_RULES)?.categoryId).toBe('supermercado')
    expect(suggest('Walmart Supercenter', 'gasto', SEED_RULES)?.side).toBe('personal')
    expect(suggest('Walmart Supercenter', 'gasto', SEED_RULES)?.unitId).toBeNull()
    expect(suggest('Uber Eats', 'gasto', SEED_RULES)?.categoryId).toBe('comida')
    expect(suggest('Uber', 'gasto', SEED_RULES)?.categoryId).toBe('transporte')
    expect(suggest('CapCut Pro', 'gasto', SEED_RULES)?.unitId).toBe('tiktok')
    expect(suggest('Angi Leads', 'gasto', SEED_RULES)?.categoryId).toBe('comisiones')
  })

  it('aprende solo cuando corriges', () => {
    expect(planLearning('Home Depot', 'gasto', 'materiales', 'handyman', SEED_RULES)).toBe('noop')
    expect(planLearning('Home Depot', 'gasto', 'herramientas', 'handyman', SEED_RULES)).toBe('upsert')
    expect(planLearning('Taller raro', 'gasto', 'comida', 'personal', SEED_RULES)).toBe('upsert')
    expect(planLearning('Taller raro', 'gasto', 'otros-personal', 'personal', SEED_RULES)).toBe('noop')
    const learned: Rule = {
      id: 'learn:gasto:home depot',
      pattern: 'Home Depot',
      categoryId: 'herramientas',
      unitId: 'handyman',
      type: 'gasto',
      source: 'aprendida',
    }
    const rules = [...SEED_RULES, learned]
    expect(suggest('Home Depot', 'gasto', rules)?.categoryId).toBe('herramientas')
    expect(planLearning('Home Depot', 'gasto', 'herramientas', 'handyman', rules)).toBe('noop')
    expect(planLearning('Home Depot', 'gasto', 'materiales', 'handyman', rules)).toBe('delete')
  })
})
