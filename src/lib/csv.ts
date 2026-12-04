import { formatAmountInput } from './money.ts'
import type { Category, Transaction, Unit } from './types.ts'

function cell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function transactionsToCsv(txs: Transaction[], categories: Category[], units: Unit[]): string {
  const categoryName = new Map(categories.map((category) => [category.id, category.name]))
  const unitName = new Map(units.map((unit) => [unit.id, unit.name]))
  const header = ['fecha', 'tipo', 'lado', 'monto_usd', 'comercio', 'categoria', 'unidad', 'cuenta', 'notas', 'comprobantes']
  const lines = txs
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
    .map((tx) => [
      tx.date,
      tx.type,
      tx.side === 'negocio' ? 'negocio' : 'personal',
      formatAmountInput(tx.amountCents),
      tx.merchant,
      categoryName.get(tx.categoryId) ?? '',
      tx.unitId ? (unitName.get(tx.unitId) ?? '') : '',
      tx.account,
      tx.notes,
      String(tx.photoCount),
    ].map(cell).join(','))
  return `\uFEFF${header.join(',')}\n${lines.join('\n')}\n`
}
