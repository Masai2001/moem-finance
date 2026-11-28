import { useMemo, useState } from 'react'
import { ChartLegend, CategoryBars, TrendChart } from '../charts.tsx'
import { useFinance } from '../finance.tsx'
import { transactionsToCsv } from '../lib/csv.ts'
import { deliverFile, type Delivery } from '../lib/download.ts'
import { formatMoney } from '../lib/money.ts'
import { buildReport } from '../lib/stats.ts'
import { go } from '../router.ts'
import { FileLink } from '../ui.tsx'
import { PeriodBar, UnitChips } from './PeriodBar.tsx'

function compare(current: number, previous: number): string {
  if (previous === 0 && current === 0) return 'igual que antes'
  if (previous === 0) return 'sin base anterior'
  const diff = current - previous
  if (diff === 0) return 'igual que antes'
  const pct = Math.round((Math.abs(diff) / previous) * 100)
  return `${diff > 0 ? 'más' : 'menos'} ${formatMoney(Math.abs(diff))} (${pct}%)`
}

export function AnalysisPage() {
  const finance = useFinance()
  const report = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, finance.unitFilter),
    [finance.categories, finance.period, finance.transactions, finance.unitFilter, finance.units],
  )
  const [file, setFile] = useState<Delivery | null>(null)
  const unit = finance.unitOf(finance.unitFilter)
  const negocio = !unit || unit.kind === 'negocio'

  async function exportCsv() {
    const csv = transactionsToCsv(report.items, finance.categories, finance.units)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const delivery = await deliverFile(blob, `moem-finance-${report.range.start}.csv`, 'text/csv')
    if (delivery.kind === 'link') setFile(delivery)
    else finance.notify('CSV listo para compartir.')
  }

  return (
    <div className="page">
      <header className="topbar">
        <p className="eyebrow">Análisis</p>
      </header>
      <PeriodBar period={finance.period} onChange={finance.setPeriod} />
      <UnitChips units={finance.units} value={finance.unitFilter} onChange={finance.setUnitFilter} />
      <section className="summary">
        <div><span className="lbl">Ingresos</span><span className="money income">{formatMoney(report.current.income)}</span></div>
        <div><span className="lbl">Gastos</span><span className="money expense">{formatMoney(report.current.expense)}</span></div>
        <div className="net"><span className="lbl">Balance</span><span className="money">{formatMoney(report.current.net)}</span></div>
      </section>
      <p className="muted">Contra el periodo anterior: ingresos {compare(report.current.income, report.previous.income)}; gastos {compare(report.current.expense, report.previous.expense)}.</p>

      <section className="stack">
        <h2>Resultado del negocio</h2>
        <p className="muted">Ingresos menos gastos. Sirve para los impuestos.</p>
        {negocio && report.pnl.length === 0 ? <p className="muted">Sin unidades de negocio.</p> : null}
        {!negocio ? <p className="muted">Esta unidad es personal. No entra al resultado del negocio.</p> : null}
        {negocio ? report.pnl.map((row) => (
          <div className="card" key={row.id}>
            <div className="pnl">
              <strong><i className="dot" style={{ background: row.color }} /> {row.shortName}</strong>
              <span className={row.net >= 0 ? 'money income' : 'money expense'}>{formatMoney(row.net)}</span>
            </div>
            <p className="muted">Ingresos {formatMoney(row.income)} · Gastos {formatMoney(row.expense)}</p>
          </div>
        )) : null}
        {finance.unitFilter === 'todas' ? <p className="muted">Gastos personales {formatMoney(report.personalExpense)}.</p> : null}
      </section>

      <section className="stack">
        <h2>Gastos por categoría</h2>
        <CategoryBars rows={report.expenseCategories} empty="Sin gastos en este periodo." />
      </section>
      {report.incomeCategories.length > 0 ? (
        <section className="stack">
          <h2>Ingresos por categoría</h2>
          <CategoryBars rows={report.incomeCategories} empty="Sin ingresos." />
        </section>
      ) : null}

      <section className="stack">
        <h2>{report.trendTitle}</h2>
        <ChartLegend />
        <TrendChart points={report.trend} title={report.trendTitle} />
      </section>
      {report.sixMonths ? (
        <section className="stack">
          <h2>Últimos 6 meses</h2>
          <ChartLegend />
          <TrendChart points={report.sixMonths} title="Últimos 6 meses" />
        </section>
      ) : null}

      <section className="stack">
        <h2>Comercios</h2>
        {report.merchants.length === 0 ? <p className="muted">Sin gastos para ordenar.</p> : report.merchants.map((merchant) => (
          <div className="row-between" key={merchant.name}>
            <span>{merchant.name} · {merchant.count}</span>
            <span className="money">{formatMoney(merchant.cents)}</span>
          </div>
        ))}
      </section>

      {file?.kind === 'link' ? (
        <FileLink url={file.url} filename={file.filename} label="Guardar CSV" onDone={() => { URL.revokeObjectURL(file.url); setFile(null) }} />
      ) : null}
      <div className="split">
        <button className="btn" type="button" data-testid="export-csv" onClick={() => void exportCsv()}>Exportar CSV</button>
        <button className="btn" type="button" onClick={() => go('/informe')}>Informe PDF</button>
      </div>
    </div>
  )
}
