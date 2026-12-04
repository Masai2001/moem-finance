import { describe, expect, it } from 'vitest'
import { changeRatio, groupedCents, monthlyCashFlow, projectMonth, sumFlow, type FlowTx } from './cashflow.ts'

const tx = (partial: Partial<FlowTx> & Pick<FlowTx, 'type' | 'amountCents' | 'date'>): FlowTx => ({
  categoryId: 'otros',
  side: 'personal',
  ...partial,
})

describe('cash flow', () => {
  it('resta gastos de ingresos y calcula la tasa de ahorro', () => {
    const flow = sumFlow([
      tx({ type: 'ingreso', amountCents: 100000, date: '2026-11-01' }),
      tx({ type: 'gasto', amountCents: 40000, date: '2026-11-02', fixedId: 'renta' }),
      tx({ type: 'gasto', amountCents: 10000, date: '2026-11-03' }),
    ])
    expect(flow.income).toBe(100000)
    expect(flow.expense).toBe(50000)
    expect(flow.net).toBe(50000)
    expect(flow.savingsRate).toBeCloseTo(0.5)
    expect(flow.fixedExpense).toBe(40000)
    expect(flow.variableExpense).toBe(10000)
    expect(sumFlow([]).savingsRate).toBeNull()
  })

  it('acumula el saldo y compara contra el mes anterior', () => {
    const series = monthlyCashFlow([
      tx({ type: 'ingreso', amountCents: 20000, date: '2026-09-01' }),
      tx({ type: 'gasto', amountCents: 5000, date: '2026-10-01' }),
      tx({ type: 'ingreso', amountCents: 30000, date: '2026-11-01' }),
      tx({ type: 'gasto', amountCents: 10000, date: '2026-11-02' }),
    ], '2026-11', 2)
    expect(series.map((point) => point.month)).toEqual(['2026-10', '2026-11'])
    expect(series[0]?.net).toBe(-5000)
    expect(series[0]?.cumulative).toBe(15000)
    expect(series[1]?.cumulative).toBe(35000)
    expect(changeRatio(20000, 10000)).toBe(1)
    expect(changeRatio(100, 0)).toBeNull()
  })

  it('proyecta el mes sumando los fijos que faltan, sin inventar gastos variables', () => {
    const projected = projectMonth([
      tx({ type: 'ingreso', amountCents: 80000, date: '2026-11-01' }),
      tx({ type: 'gasto', amountCents: 20000, date: '2026-11-02' }),
    ], 45000)
    expect(projected.projectedExpense).toBe(65000)
    expect(projected.projectedNet).toBe(15000)
    expect(projected.pendingFixedCents).toBe(45000)
  })

  it('agrupa ingresos por fuente', () => {
    const rows = groupedCents([
      tx({ type: 'ingreso', amountCents: 100, date: '2026-11-01', sourceId: 'rodie' }),
      tx({ type: 'ingreso', amountCents: 50, date: '2026-11-02', sourceId: 'rodie' }),
      tx({ type: 'ingreso', amountCents: 70, date: '2026-11-03' }),
      tx({ type: 'gasto', amountCents: 999, date: '2026-11-04', sourceId: 'rodie' }),
    ], 'ingreso', (item) => item.sourceId || 'none')
    expect(rows).toEqual([{ key: 'rodie', cents: 150 }, { key: 'none', cents: 70 }])
  })
})