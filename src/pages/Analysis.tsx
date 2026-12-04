import { useMemo, useState } from 'react'
import { ChartLegend, CategoryBars, TrendChart } from '../charts.tsx'
import { useFinance } from '../finance.tsx'
import { transactionsToCsv } from '../lib/csv.ts'
import { deliverFile, type Delivery } from '../lib/download.ts'
import { formatMoney } from '../lib/money.ts'
import { buildReport } from '../lib/stats.ts'
import { go } from '../router.ts'
import { FileLink } from '../ui.tsx'
import { PeriodBar, SideSwitch, UnitChips } from './PeriodBar.tsx'

function CompareCard({ title, report }: { title: string; report: ReturnType<typeof buildReport> }) {
  return (
    <article className="card">
      <h2>{title}</h2>
      <p>Ingresos {formatMoney(report.current.income)}</p>
      <p>Gastos {formatMoney(report.current.expense)}</p>
      <p className="money">Balance {formatMoney(report.current.net)}</p>
      <CategoryBars rows={report.expenseCategories} empty="Sin gastos." />
      {title === 'Negocio' ? report.pnl.map((row) => (
        <p key={row.id}>{row.shortName}: {formatMoney(row.net)}</p>
      )) : null}
    </article>
  )
}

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
  const [comparar, setComparar] = useState(false)
  const [file, setFile] = useState<Delivery | null>(null)
  const unitFilter = finance.side === 'negocio' ? finance.unitFilter : 'todas'
  const report = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, unitFilter, finance.side),
    [finance.categories, finance.period, finance.side, finance.transactions, finance.units, unitFilter],
  )
  const personalReport = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, 'todas', 'personal'),
    [finance.categories, finance.period, finance.transactions, finance.units],
  )
  const businessReport = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, 'todas', 'negocio'),
    [finance.categories, finance.period, finance.transactions, finance.units],
  )

  async function exportCsv(both: boolean) {
    const items = both ? [...personalReport.items, ...businessReport.items] : report.items
    const csv = transactionsToCsv(items, finance.categories, finance.units)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const delivery = await deliverFile(blob, `moem-finance-${both ? 'ambos-' : ''}${report.range.start}.csv`, 'text/csv')
    if (delivery.kind === 'link') setFile(delivery)
    else finance.notify('CSV listo para compartir.')
  }

  return (
    <div className="page">
      <header className="topbar">
        <p className="eyebrow">Análisis</p>
      </header>
      <div className="stack">
        <SideSwitch value={finance.side} onChange={(next) => { setComparar(false); finance.setSide(next) }} />
        <button type="button" data-testid="comparar" className={comparar ? 'btn primary' : 'btn'} onClick={() => setComparar((current) => !current)}>{comparar ? 'Viendo comparación' : 'Comparar'}</button>
      </div>
      <PeriodBar period={finance.period} onChange={finance.setPeriod} />
      {!comparar && finance.side === 'negocio' ? <UnitChips units={finance.activeUnits} value={finance.unitFilter} onChange={finance.setUnitFilter} /> : null}
      {comparar ? (
        <section className="compare-grid" data-testid="comparar-vista">
          <CompareCard title="Personal" report={personalReport} />
          <CompareCard title="Negocio" report={businessReport} />
        </section>
      ) : null}
      {!comparar ? <section className="summary">
        <div><span className="lbl">Ingresos</span><span className="money income">{formatMoney(report.current.income)}</span></div>
        <div><span className="lbl">Gastos</span><span className="money expense">{formatMoney(report.current.expense)}</span></div>
        <div className="net"><span className="lbl">Balance</span><span className="money">{formatMoney(report.current.net)}</span></div>
      </section> : null}
      {!comparar ? <p className="muted">Contra el periodo anterior: ingresos {compare(report.current.income, report.previous.income)}; gastos {compare(report.current.expense, report.previous.expense)}.</p> : null}

      {!comparar && finance.side === 'negocio' ? <section className="stack">
        <h2>Resultado del negocio</h2>
        <p className="muted">Ingresos menos gastos, por unidad. Sirve para los impuestos.</p>
        {report.pnl.length === 0 ? <p className="muted">Sin unidades de negocio.</p> : null}
        {report.pnl.map((row) => (
          <div className="card" key={row.id}>
            <div className="pnl">
              <strong><i className="dot" style={{ background: row.color }} /> {row.shortName}</strong>
              <span className={row.net >= 0 ? 'money income' : 'money expense'}>{formatMoney(row.net)}</span>
            </div>
            <p className="muted">Ingresos {formatMoney(row.income)} · Gastos {formatMoney(row.expense)}</p>
          </div>
        ))}
      </section> : null}

      {!comparar ? <section className="stack">
        <h2>Gastos por categoría</h2>
        <CategoryBars rows={report.expenseCategories} empty="Sin gastos en este periodo." />
      </section> : null}
      {!comparar && report.incomeCategories.length > 0 ? (
        <section className="stack">
          <h2>Ingresos por categoría</h2>
          <CategoryBars rows={report.incomeCategories} empty="Sin ingresos." />
        </section>
      ) : null}

      {!comparar ? <section className="stack">
        <h2>{report.trendTitle}</h2>
        <ChartLegend />
        <TrendChart points={report.trend} title={report.trendTitle} />
      </section> : null}
      {!comparar && report.sixMonths ? (
        <section className="stack">
          <h2>Últimos 6 meses</h2>
          <ChartLegend />
          <TrendChart points={report.sixMonths} title="Últimos 6 meses" />
        </section>
      ) : null}

      {!comparar ? <section className="stack">
        <h2>Comercios</h2>
        {report.merchants.length === 0 ? <p className="muted">Sin gastos para ordenar.</p> : report.merchants.map((merchant) => (
          <div className="row-between" key={merchant.name}>
            <span>{merchant.name} · {merchant.count}</span>
            <span className="money">{formatMoney(merchant.cents)}</span>
          </div>
        ))}
      </section> : null}

      {file?.kind === 'link' ? (
        <FileLink url={file.url} filename={file.filename} label="Guardar CSV" onDone={() => { URL.revokeObjectURL(file.url); setFile(null) }} />
      ) : null}
      <div className="split">
        <button className="btn" type="button" data-testid="export-csv" onClick={() => void exportCsv(false)}>CSV este lado</button>
        <button className="btn" type="button" onClick={() => void exportCsv(true)}>CSV ambos</button>
      </div>
      <div className="split">
        <button className="btn" type="button" onClick={() => go('/informe')}>PDF este lado</button>
        <button className="btn" type="button" onClick={() => go('/informe?ambos=1')}>PDF ambos</button>
      </div>
    </div>
  )
}
