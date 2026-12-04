import { useMemo } from 'react'
import { TrendChart } from '../charts.tsx'
import { useFinance } from '../finance.tsx'
import { changeRatio, groupedCents, monthlyCashFlow, projectMonth, sumFlow } from '../lib/cashflow.ts'
import { formatMonthShort, monthKey } from '../lib/dates.ts'
import { Avatar } from '../avatar.tsx'
import { categoryAvatar } from '../lib/avatar.ts'
import { categoryLabel, t } from '../lib/i18n.ts'
import { formatMoney } from '../lib/money.ts'
import { dueDatesInMonth, linkPayments } from '../lib/recurrence.ts'
import type { PeriodState, Side } from '../lib/types.ts'
import { go } from '../router.ts'

function percent(ratio: number | null): string {
  if (ratio == null) return '—'
  const rounded = Math.round(ratio * 100)
  return `${rounded > 0 ? '+' : ''}${rounded}%`
}

export function FlowSection({ periodStart, periodEnd, prevStart, prevEnd, mode, scope }: { periodStart: string; periodEnd: string; prevStart: string; prevEnd: string; mode: PeriodState['mode']; scope: Side | 'todo' }) {
  const finance = useFinance()
  const scoped = useMemo(
    () => finance.transactions.filter((tx) => scope === 'todo' || tx.side === scope),
    [finance.transactions, scope],
  )
  const currentTx = scoped.filter((tx) => tx.date >= periodStart && tx.date <= periodEnd)
  const previousTx = scoped.filter((tx) => tx.date >= prevStart && tx.date <= prevEnd)
  const current = sumFlow(currentTx)
  const previous = sumFlow(previousTx)
  const series = monthlyCashFlow(scoped, monthKey(periodEnd), 12)
  const incomeRows = groupedCents(currentTx, 'ingreso', (tx) => tx.sourceId || 'none')
  const expenseRows = groupedCents(currentTx, 'gasto', (tx) => tx.categoryId)
  const month = mode === 'mes' ? monthKey(periodStart) : null
  const pending = useMemo(() => {
    if (!month) return 0
    return finance.fixedExpenses.filter((item) => item.archived === 0 && (scope === 'todo' || item.side === scope)).reduce((sum, item) => {
      const dues = dueDatesInMonth(item, month)
      const links = linkPayments(dues, finance.transactions.filter((tx) => tx.fixedId === item.id).map((tx) => ({ id: tx.id, date: tx.date })))
      return sum + links.filter((link) => !link.txId).length * item.amountCents
    }, 0)
  }, [finance.fixedExpenses, finance.transactions, month, scope])
  const projection = month ? projectMonth(currentTx, pending) : null
  const sourceName = (id: string) => finance.sources.find((source) => source.id === id)?.name ?? t('flow.noSource')

  return (
    <section className="stack" data-testid="cashflow">
      <div className="summary">
        <div><span className="lbl">{t('flow.income')}</span><span className="money income">{formatMoney(current.income)}</span><span className="lbl">{percent(changeRatio(current.income, previous.income))} {t('flow.vs')}</span></div>
        <div><span className="lbl">{t('flow.expense')}</span><span className="money expense">{formatMoney(current.expense)}</span><span className="lbl">{percent(changeRatio(current.expense, previous.expense))} {t('flow.vs')}</span></div>
        <div className="net"><span className="lbl">{t('flow.net')}</span><span className="money">{formatMoney(current.net)}</span></div>
      </div>
      <p className="muted">{t('flow.savings')}: {current.savingsRate == null ? t('flow.noSavings') : percent(current.savingsRate)}</p>
      <h2>{t('flow.chart')}</h2>
      <p className="muted">{t('flow.chartHint')}</p>
      <TrendChart points={series.map((point) => ({ key: point.month, label: formatMonthShort(point.month), income: point.income, expense: point.expense }))} title={t('flow.chart')} />
      <p className="muted">{t('flow.cumulative')}: {formatMoney(series.at(-1)?.cumulative ?? 0)}</p>
      <h2>{t('flow.bySource')}</h2>
      {incomeRows.length === 0 ? <p className="muted">{t('analysis.noIncome')}</p> : incomeRows.map((row) => (
        <div className="row-between" key={row.key}><span className="chip" style={{ paddingLeft: 4 }}>{(() => { const source = finance.sources.find((item) => item.id === row.key); const look = source ? { icon: source.icon || 'dollar', color: source.color || '#2EB84B' } : { icon: 'spark', color: '#455A64' }; return <Avatar icon={look.icon} color={look.color} label={row.key === 'none' ? t('flow.noSource') : sourceName(row.key)} size={22} /> })()}{row.key === 'none' ? t('flow.noSource') : sourceName(row.key)}</span><span className="money">{formatMoney(row.cents)}</span></div>
      ))}
      <h2>{t('flow.byCategory')}</h2>
      {expenseRows.length === 0 ? <p className="muted">{t('analysis.noExpenses')}</p> : expenseRows.map((row) => (
        <div className="row-between" key={row.key}><span className="chip" style={{ paddingLeft: 4 }}><Avatar {...categoryAvatar(finance.categories.find((category) => category.id === row.key), row.key)} label={categoryLabel(row.key, finance.categoryName(row.key))} size={22} />{categoryLabel(row.key, finance.categoryName(row.key))}</span><span className="money">{formatMoney(row.cents)}</span></div>
      ))}
      <h2>{t('flow.fixedVs')}</h2>
      <p>{t('flow.fixed')} {formatMoney(current.fixedExpense)} · {t('flow.variable')} {formatMoney(current.variableExpense)}</p>
      {projection ? (
        <div className="card">
          <h2>{t('flow.projection')}</h2>
          <p>{t('flow.pending')}: {formatMoney(projection.pendingFixedCents)}</p>
          <p>{t('flow.projectedExpense')}: {formatMoney(projection.projectedExpense)}</p>
          <p className="money">{t('flow.projectedNet')}: {formatMoney(projection.projectedNet)}</p>
          {projection.pendingFixedCents === 0 ? <p className="muted">{t('flow.noPending')}</p> : null}
        </div>
      ) : null}
      <div className="split">
        <button className="btn" type="button" onClick={() => go('/fuentes')}>{t('source.manage')}</button>
        <button className="btn" type="button" onClick={() => go('/fijos')}>{t('fixed.manage')}</button>
      </div>
    </section>
  )
}
