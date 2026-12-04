import { useMemo } from 'react'
import { useFinance } from '../finance.tsx'
import { formatDay } from '../lib/dates.ts'
import { formatMoney } from '../lib/money.ts'
import { buildReport } from '../lib/stats.ts'
import { go } from '../router.ts'

export function ReportPage() {
  const finance = useFinance()
  const ambos = location.hash.includes('ambos=1')
  const report = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, ambos || finance.side === 'personal' ? 'todas' : finance.unitFilter, ambos ? 'todas' : finance.side),
    [ambos, finance.categories, finance.period, finance.side, finance.transactions, finance.unitFilter, finance.units],
  )
  const unit = finance.unitOf(finance.unitFilter)
  return (
    <div className="page">
      <header className="topbar no-print">
        <button className="back" type="button" aria-label="Volver" onClick={() => go('/analisis')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">Informe</p>
          <h1>{report.range.detail}</h1>
        </div>
      </header>
      <div className="no-print">
        <button className="btn primary block" type="button" onClick={() => window.print()}>Imprimir o guardar PDF</button>
        <p className="hint">En el teléfono elige la impresora “Guardar como PDF”.</p>
      </div>
      <section>
        <p className="eyebrow">MOEM Finance · Masai Estanga</p>
        <h1>{report.range.detail}</h1>
        <p className="muted">{ambos ? 'Personal y Negocio' : finance.side === 'personal' ? 'Personal' : unit && finance.unitFilter !== 'todas' ? unit.name : 'Negocio'} · {report.current.count} movimientos</p>
      </section>
      <section className="summary">
        <div><span className="lbl">Ingresos</span><span className="money income">{formatMoney(report.current.income)}</span></div>
        <div><span className="lbl">Gastos</span><span className="money expense">{formatMoney(report.current.expense)}</span></div>
        <div className="net"><span className="lbl">Balance</span><span className="money">{formatMoney(report.current.net)}</span></div>
      </section>
      <section className="stack">
        <h2>Resultado por negocio</h2>
        {report.pnl.map((row) => (
          <p key={row.id} className="row-between"><span>{row.name}</span><strong>{formatMoney(row.net)}</strong></p>
        ))}
        <p className="muted">Gastos personales {formatMoney(report.personalExpense)}</p>
      </section>
      <section>
        <h2>Por categoría</h2>
        <table className="report">
          <thead><tr><th>Categoría</th><th className="num">Monto</th></tr></thead>
          <tbody>
            {report.expenseCategories.map((row) => (
              <tr key={row.id}><td>{row.name}</td><td className="num">{formatMoney(row.cents)}</td></tr>
            ))}
            {report.incomeCategories.map((row) => (
              <tr key={row.id}><td>{row.name} (ingreso)</td><td className="num">{formatMoney(row.cents)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2>Movimientos</h2>
        <table className="report">
          <thead><tr><th>Fecha</th><th>Detalle</th><th className="num">Monto</th></tr></thead>
          <tbody>
            {report.items.slice().sort((a, b) => a.date.localeCompare(b.date)).map((tx) => (
              <tr key={tx.id}>
                <td>{formatDay(tx.date)}</td>
                <td>{tx.side === 'negocio' ? 'Negocio' : 'Personal'} · {tx.merchant || 'Sin nombre'} · {finance.categoryName(tx.categoryId)}{tx.photoCount === 0 ? ' · Sin comprobante' : ''}</td>
                <td className="num">{tx.type === 'gasto' ? '−' : '+'}{formatMoney(tx.amountCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
