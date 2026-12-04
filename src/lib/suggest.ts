import { normalize } from './text.ts'
import type { Category, Rule, Side, TxType } from './types.ts'

export interface Suggestion {
  categoryId: string
  unitId: string | null
  side: Side
  source: Rule['source']
  pattern: string
}

export function ruleSide(rule: Rule): Side {
  if (rule.side === 'personal' || rule.side === 'negocio') return rule.side
  if (rule.unitId && rule.unitId !== 'personal') return 'negocio'
  return 'personal'
}

function active(rule: Rule, categories?: Category[]): boolean {
  if (!categories) return true
  return categories.some((category) => category.id === rule.categoryId && category.archived === 0)
}

export function patternHits(merchantNorm: string, patternNorm: string): boolean {
  if (patternNorm.length < 2 || !merchantNorm) return false
  if (merchantNorm === patternNorm) return true
  return ` ${merchantNorm} `.includes(` ${patternNorm} `)
}

export function learnedHits(merchantNorm: string, keyNorm: string): boolean {
  if (keyNorm.length < 2 || !merchantNorm) return false
  if (merchantNorm === keyNorm) return true
  if (` ${merchantNorm} `.includes(` ${keyNorm} `)) return true
  if (merchantNorm.length >= 4 && ` ${keyNorm} `.includes(` ${merchantNorm} `)) return true
  return false
}

function best(merchantNorm: string, type: TxType, rules: Rule[], source: 'aprendida' | 'keyword', categories?: Category[], side?: Side | null): Rule | null {
  let winner: Rule | null = null
  let length = -1
  for (const rule of rules) {
    if (source === 'aprendida' && rule.source !== 'aprendida') continue
    if (source === 'keyword' && rule.source === 'aprendida') continue
    if (rule.type !== 'ambos' && rule.type !== type) continue
    if (side && ruleSide(rule) !== side) continue
    if (!active(rule, categories)) continue
    const pattern = normalize(rule.pattern)
    const hit = source === 'aprendida' ? learnedHits(merchantNorm, pattern) : patternHits(merchantNorm, pattern)
    if (hit && pattern.length > length) {
      winner = rule
      length = pattern.length
    }
  }
  return winner
}

export function suggest(merchant: string, type: TxType, rules: Rule[], categories?: Category[], side?: Side | null): Suggestion | null {
  const merchantNorm = normalize(merchant)
  if (merchantNorm.length < 2) return null
  const learned = best(merchantNorm, type, rules, 'aprendida', categories, side)
  const keyword = best(merchantNorm, type, rules, 'keyword', categories, side)
  const rule = learned ?? keyword
  if (!rule) return null
  const ruleSideValue = ruleSide(rule)
  return {
    categoryId: rule.categoryId,
    unitId: ruleSideValue === 'personal' ? null : rule.unitId,
    side: ruleSideValue,
    source: rule.source,
    pattern: rule.pattern,
  }
}

function sameChoice(rule: Rule, categoryId: string, unitId: string | null): boolean {
  if (rule.categoryId !== categoryId) return false
  if (rule.unitId == null) return true
  return rule.unitId === unitId
}

export function planLearning(
  merchant: string,
  type: TxType,
  categoryId: string,
  unitId: string | null,
  rules: Rule[],
  categories?: Category[],
  side?: Side,
): 'noop' | 'upsert' | 'delete' {
  const merchantNorm = normalize(merchant)
  if (merchantNorm.length < 2) return 'noop'
  const inferred = side ?? (unitId && unitId !== 'personal' ? 'negocio' : 'personal')
  const learned = best(merchantNorm, type, rules, 'aprendida', categories, inferred)
  const keyword = best(merchantNorm, type, rules, 'keyword', categories, inferred)
  if (learned) {
    if (sameChoice(learned, categoryId, unitId)) return 'noop'
    if (keyword && sameChoice(keyword, categoryId, unitId)) return 'delete'
    return 'upsert'
  }
  if (keyword) {
    if (sameChoice(keyword, categoryId, unitId)) return 'noop'
    return 'upsert'
  }
  if (categoryId.startsWith('otros')) return 'noop'
  return 'upsert'
}

export function categoryFits(category: Category | undefined, type: TxType, side: Side | undefined): boolean {
  if (!category || category.archived || category.type !== type) return false
  if (category.scope === 'ambos') return true
  if (!side) return true
  return category.scope === side
}

export function defaultCategoryId(type: TxType, side: Side, categories: Category[]): string {
  const id = type === 'ingreso'
    ? (side === 'negocio' ? 'otros-ingreso-negocio' : 'otros-ingreso-personal')
    : (side === 'negocio' ? 'otros-negocio' : 'otros-personal')
  return categories.find((category) => category.id === id && category.archived === 0)?.id
    ?? categories.find((category) => categoryFits(category, type, side))?.id
    ?? ''
}
