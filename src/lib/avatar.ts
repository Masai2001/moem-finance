import { defaultAvatar } from './glyphs.ts'
import type { Category, FixedExpense, IncomeSource, Transaction } from './types.ts'

export interface AvatarChoice {
  icon: string
  color: string
}

export function categoryAvatar(category: Pick<Category, 'id' | 'icon' | 'color'> | undefined, id = ''): AvatarChoice {
  const fallback = defaultAvatar(category?.id || id)
  return {
    icon: category?.icon || fallback.icon,
    color: category?.color || fallback.color,
  }
}

export function resolveAvatar(
  tx: Pick<Transaction, 'type' | 'categoryId' | 'sourceId' | 'fixedId' | 'icon' | 'color'>,
  categories: Category[],
  sources: IncomeSource[],
  fixed: FixedExpense[],
): AvatarChoice {
  const category = categories.find((item) => item.id === tx.categoryId)
  const base = categoryAvatar(category, tx.categoryId)
  if (tx.icon || tx.color) {
    return { icon: tx.icon || base.icon, color: tx.color || base.color }
  }
  if (tx.type === 'ingreso' && tx.sourceId) {
    const source = sources.find((item) => item.id === tx.sourceId)
    if (source?.icon || source?.color) return { icon: source.icon || base.icon, color: source.color || base.color }
  }
  if (tx.fixedId) {
    const bill = fixed.find((item) => item.id === tx.fixedId)
    if (bill?.icon || bill?.color) return { icon: bill.icon || base.icon, color: bill.color || base.color }
  }
  return base
}
