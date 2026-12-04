import { addMonthsKey } from './dates.ts'
import type { Side, TxType } from './types.ts'

export interface FlowTx {
  type: TxType
  amountCents: number
  date: string
  categoryId: string
  sourceId?: string | null
  fixedId?: string | null
  side: Side
}

export interface FlowTotals {
  income: number
  expense: number
  net: number
  savingsRate: number | null
  fixedExpense: number
  variableExpense: number
}

export function sumFlow(txs: FlowTx[]): FlowTotals {
  let income = 0
  let expense = 0
  let fixedExpense = 0
  for (const tx of txs) {
    if (tx.type === 'ingreso') income += tx.amountCents
    else {
      expense += tx.amountCents
      if (tx.fixedId) fixedExpense += tx.amountCents
    }
  }
  return {
    income,
    expense,
    net: income - expense,
    savingsRate: income > 0 ? (income - expense) / income : null,
    fixedExpense,
    variableExpense: expense - fixedExpense,
  }
}

export function changeRatio(current: number, previous: number): number | null {
  if (previous === 0) return null
  return (current - previous) / previous
}

export interface MonthPoint extends FlowTotals {
  month: string
  cumulative: number
}

export function monthlyCashFlow(txs: FlowTx[], endMonth: string, count: number): MonthPoint[] {
  const months: string[] = []
  for (let i = count - 1; i >= 0; i -= 1) months.push(addMonthsKey(endMonth, -i))
  const first = months[0] ?? endMonth
  let cumulative = sumFlow(txs.filter((tx) => tx.date.slice(0, 7) < first)).net
  return months.map((month) => {
    const flow = sumFlow(txs.filter((tx) => tx.date.slice(0, 7) === month))
    cumulative += flow.net
    return { month, cumulative, ...flow }
  })
}

export function projectMonth(recorded: FlowTx[], pendingFixedCents: number): FlowTotals & { pendingFixedCents: number; projectedExpense: number; projectedNet: number } {
  const flow = sumFlow(recorded)
  const projectedExpense = flow.expense + pendingFixedCents
  return { ...flow, pendingFixedCents, projectedExpense, projectedNet: flow.income - projectedExpense }
}

export function groupedCents(txs: FlowTx[], type: TxType, keyOf: (tx: FlowTx) => string): { key: string; cents: number }[] {
  const map = new Map<string, number>()
  for (const tx of txs) {
    if (tx.type !== type) continue
    const key = keyOf(tx)
    map.set(key, (map.get(key) ?? 0) + tx.amountCents)
  }
  return [...map.entries()].map(([key, cents]) => ({ key, cents })).sort((a, b) => b.cents - a.cents)
}
