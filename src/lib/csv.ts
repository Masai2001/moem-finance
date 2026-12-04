import { accountLabel, categoryLabel, displayText, sideLabel, t, unitLabel } from './i18n.ts'
import { formatAmountInput } from './money.ts'
import type { Category, FixedExpense, IncomeSource, Transaction, Unit } from './types.ts'

function cell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function transactionsToCsv(txs: Transaction[], categories: Category[], units: Unit[], sources: IncomeSource[] = [], fixed: FixedExpense[] = []): string {
  const categoryName = new Map(categories.map((category) => [category.id, category.name]))
  const unitName = new Map(units.map((unit) => [unit.id, unitLabel(unit, 'name')]))
  const sourceName = new Map(sources.map((source) => [source.id, source.name]))
  const fixedName = new Map(fixed.map((item) => [item.id, item.name]))
  const header = [t('csv.date'), t('csv.type'), t('csv.side'), t('csv.amount'), t('csv.merchant'), t('csv.category'), t('csv.unit'), t('csv.account'), t('csv.notes'), t('csv.proofs'), t('csv.source'), t('csv.fixed'), t('csv.icon'), t('csv.color')]
  const lines = txs
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
    .map((tx) => [
      tx.date,
      tx.type === 'ingreso' ? t('form.income') : t('form.expense'),
      sideLabel(tx.side),
      formatAmountInput(tx.amountCents),
      displayText(tx.merchant, tx.labelKey, tx.demo === 1),
      categoryLabel(tx.categoryId, categoryName.get(tx.categoryId)),
      tx.unitId ? (unitName.get(tx.unitId) ?? '') : '',
      accountLabel(tx.account),
      displayText(tx.notes, tx.notesKey, tx.demo === 1),
      String(tx.photoCount),
      tx.sourceId ? (sourceName.get(tx.sourceId) ?? '') : '',
      tx.fixedId ? (fixedName.get(tx.fixedId) ?? '') : '',
      tx.icon ?? '',
      tx.color ?? '',
    ].map(cell).join(','))
  return `\uFEFF${header.join(',')}\n${lines.join('\n')}\n`
}
