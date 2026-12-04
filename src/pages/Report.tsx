import { useMemo } from 'react'
import { useFinance } from '../finance.tsx'
import { useI18n } from '../i18n.tsx'
import { categoryLabel, displayText, sideLabel, t, unitLabel } from '../lib/i18n.ts'
import { formatDay } from '../lib/dates.ts'
import { formatMoney } from '../lib/money.ts'
import { buildReport } from '../lib/stats.ts'
import { BrandLockup } from '../brand.tsx'
import { go } from '../router.ts'

export function ReportPage() {
  const finance = useFinance()
  const { lang } = useI18n()
  const ambos = location.hash.includes('ambos=1')
  const report = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, ambos || finance.side === 'personal' ? 'todas' : finance.unitFilter, ambos ? 'todas' : finance.side),
    [ambos, finance.categories, finance.period, finance.side, finance.transactions, finance.unitFilter, finance.units, lang],
  )
  const unit = finance.unitOf(finance.unitFilter)
  return (
    <div className="page">
      <header className="topbar no-print">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/analisis')}>←</button>
        <div style={{ flex: 1 }}>
          <BrandLockup />
          <h1>{report.range.detail}</h1>
        </div>
      </header>
      <div className="no-print">
        <button className="btn primary block" type="button" onClick={() => window.print()}>{t('report.print')}</button>
        <p className="hint">{t('report.printHint')}</p>
      </div>
      <section className="report-brand">
        <BrandLockup size={42} />
        <p className="brand-tag">Track. Grow. Pro.</p>
        <p className="muted">Masai Estanga</p>
        <h1>{report.range.detail}</h1>
        <p className="muted">{ambos ? t('side.both') : finance.side === 'personal' ? sideLabel('personal') : unit && finance.unitFilter !== 'todas' ? unitLabel(unit, 'name') : sideLabel('negocio')} · {t('report.count', { count: report.current.count })}</p>
      </section>
      <section className="summary">
        <div><span className="lbl">{t('home.income')}</span><span className="money income">{formatMoney(report.current.income)}</span></div>
        <div><span className="lbl">{t('home.expense')}</span><span className="money expense">{formatMoney(report.current.expense)}</span></div>
        <div className="net"><span className="lbl">{t('home.balance')}</span><span className="money">{formatMoney(report.current.net)}</span></div>
      </section>
      <section className="stack">
        <h2>{t('report.pnl')}</h2>
        {report.pnl.map((row) => (
          <p key={row.id} className="row-between"><span>{unitLabel({ id: row.id, name: row.name, shortName: row.shortName }, 'name')}</span><strong>{formatMoney(row.net)}</strong></p>
        ))}
        <p className="muted">{t('report.personalSpend', { money: formatMoney(report.personalExpense) })}</p>
      </section>
      <section>
        <h2>{t('report.byCategory')}</h2>
        <table className="report">
          <thead><tr><th>{t('report.category')}</th><th className="num">{t('report.amount')}</th></tr></thead>
          <tbody>
            {report.expenseCategories.map((row) => (
              <tr key={row.id}><td>{categoryLabel(row.id, row.name)}</td><td className="num">{formatMoney(row.cents)}</td></tr>
            ))}
            {report.incomeCategories.map((row) => (
              <tr key={row.id}><td>{t('report.incomeTag', { name: categoryLabel(row.id, row.name) })}</td><td className="num">{formatMoney(row.cents)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2>{t('report.transactions')}</h2>
        <table className="report">
          <thead><tr><th>{t('report.date')}</th><th>{t('report.detail')}</th><th className="num">{t('report.amount')}</th></tr></thead>
          <tbody>
            {report.items.slice().sort((a, b) => a.date.localeCompare(b.date)).map((tx) => (
              <tr key={tx.id}>
                <td>{formatDay(tx.date)}</td>
                <td>{sideLabel(tx.side)} · {displayText(tx.merchant, tx.labelKey, tx.demo === 1) || t('home.unnamed')} · {finance.categoryName(tx.categoryId)}{tx.photoCount === 0 ? ` · ${t('report.noProof')}` : ''}</td>
                <td className="num">{tx.type === 'gasto' ? '−' : '+'}{formatMoney(tx.amountCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
