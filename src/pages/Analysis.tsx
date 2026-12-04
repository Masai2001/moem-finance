import { useMemo, useState } from 'react'
import { ChartLegend, CategoryBars, TrendChart } from '../charts.tsx'
import { useFinance } from '../finance.tsx'
import { useI18n } from '../i18n.tsx'
import { displayText, sideLabel, t, unitLabel } from '../lib/i18n.ts'
import { transactionsToCsv } from '../lib/csv.ts'
import { deliverFile, type Delivery } from '../lib/download.ts'
import { formatMoney } from '../lib/money.ts'
import { buildReport } from '../lib/stats.ts'
import { go } from '../router.ts'
import { FileLink } from '../ui.tsx'
import { BrandLockup } from '../brand.tsx'
import { PeriodBar, SideSwitch, UnitChips } from './PeriodBar.tsx'

function CompareCard({ title, report, showUnits }: { title: string; report: ReturnType<typeof buildReport>; showUnits?: boolean }) {
  return (
    <article className="card">
      <h2>{title}</h2>
      <p>{t('home.income')} {formatMoney(report.current.income)}</p>
      <p>{t('home.expense')} {formatMoney(report.current.expense)}</p>
      <p className="money">{t('home.balance')} {formatMoney(report.current.net)}</p>
      <CategoryBars rows={report.expenseCategories} empty={t('analysis.noSpend')} />
      {showUnits ? report.pnl.map((row) => (
        <p key={row.id}>{t('analysis.profitLine', { name: unitLabel({ id: row.id, name: row.name, shortName: row.shortName }, 'shortName'), money: formatMoney(row.net) })}</p>
      )) : null}
    </article>
  )
}

function compare(current: number, previous: number): string {
  if (previous === 0 && current === 0) return t('analysis.same')
  if (previous === 0) return t('analysis.noBase')
  const diff = current - previous
  if (diff === 0) return t('analysis.same')
  const pct = Math.round((Math.abs(diff) / previous) * 100)
  return diff > 0 ? t('analysis.more', { money: formatMoney(Math.abs(diff)), pct }) : t('analysis.less', { money: formatMoney(Math.abs(diff)), pct })
}

export function AnalysisPage() {
  const finance = useFinance()
  const { lang } = useI18n()
  const [comparar, setComparar] = useState(false)
  const [file, setFile] = useState<Delivery | null>(null)
  const unitFilter = finance.side === 'negocio' ? finance.unitFilter : 'todas'
  const report = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, unitFilter, finance.side),
    [finance.categories, finance.period, finance.side, finance.transactions, finance.units, lang, unitFilter],
  )
  const personalReport = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, 'todas', 'personal'),
    [finance.categories, finance.period, finance.transactions, finance.units, lang],
  )
  const businessReport = useMemo(
    () => buildReport(finance.transactions, finance.categories, finance.units, finance.period, 'todas', 'negocio'),
    [finance.categories, finance.period, finance.transactions, finance.units, lang],
  )

  async function exportCsv(both: boolean) {
    const items = both ? [...personalReport.items, ...businessReport.items] : report.items
    const csv = transactionsToCsv(items, finance.categories, finance.units)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const delivery = await deliverFile(blob, `moem-finance-${both ? 'ambos-' : ''}${report.range.start}.csv`, 'text/csv')
    if (delivery.kind === 'link') setFile(delivery)
    else finance.notify(t('analysis.csvReady'))
  }

  return (
    <div className="page">
      <header className="topbar">
        <BrandLockup />
      </header>
      <div className="stack">
        <SideSwitch value={finance.side} onChange={(next) => { setComparar(false); finance.setSide(next) }} />
        <button type="button" data-testid="comparar" className={comparar ? 'btn primary' : 'btn'} onClick={() => setComparar((current) => !current)}>{comparar ? t('analysis.comparing') : t('analysis.compare')}</button>
      </div>
      <PeriodBar period={finance.period} onChange={finance.setPeriod} />
      {!comparar && finance.side === 'negocio' ? <UnitChips units={finance.activeUnits} value={finance.unitFilter} onChange={finance.setUnitFilter} /> : null}
      {comparar ? (
        <section className="compare-grid" data-testid="comparar-vista">
          <CompareCard title={sideLabel('personal')} report={personalReport} />
          <CompareCard title={sideLabel('negocio')} report={businessReport} showUnits />
        </section>
      ) : null}
      {!comparar ? <section className="summary">
        <div><span className="lbl">{t('home.income')}</span><span className="money income">{formatMoney(report.current.income)}</span></div>
        <div><span className="lbl">{t('home.expense')}</span><span className="money expense">{formatMoney(report.current.expense)}</span></div>
        <div className="net"><span className="lbl">{t('home.balance')}</span><span className="money">{formatMoney(report.current.net)}</span></div>
      </section> : null}
      {!comparar ? <p className="muted">{t('analysis.vs', { income: compare(report.current.income, report.previous.income), expense: compare(report.current.expense, report.previous.expense) })}</p> : null}

      {!comparar && finance.side === 'negocio' ? <section className="stack">
        <h2>{t('analysis.pnl')}</h2>
        <p className="muted">{t('analysis.pnlHint')}</p>
        {report.pnl.length === 0 ? <p className="muted">{t('analysis.noUnits')}</p> : null}
        {report.pnl.map((row) => (
          <div className="card" key={row.id}>
            <div className="pnl">
              <strong><i className="dot" style={{ background: row.color }} /> {unitLabel({ id: row.id, name: row.name, shortName: row.shortName }, 'shortName')}</strong>
              <span className={row.net >= 0 ? 'money income' : 'money expense'}>{formatMoney(row.net)}</span>
            </div>
            <p className="muted">{t('home.income')} {formatMoney(row.income)} · {t('home.expense')} {formatMoney(row.expense)}</p>
          </div>
        ))}
      </section> : null}

      {!comparar ? <section className="stack">
        <h2>{t('analysis.byCategory')}</h2>
        <CategoryBars rows={report.expenseCategories} empty={t('analysis.noExpenses')} />
      </section> : null}
      {!comparar && report.incomeCategories.length > 0 ? (
        <section className="stack">
          <h2>{t('analysis.byIncome')}</h2>
          <CategoryBars rows={report.incomeCategories} empty={t('analysis.noIncome')} />
        </section>
      ) : null}

      {!comparar ? <section className="stack">
        <h2>{report.trendTitle}</h2>
        <ChartLegend />
        <TrendChart points={report.trend} title={report.trendTitle} />
      </section> : null}
      {!comparar && report.sixMonths ? (
        <section className="stack">
          <h2>{t('trend.sixMonths')}</h2>
          <ChartLegend />
          <TrendChart points={report.sixMonths} title="Últimos 6 meses" />
        </section>
      ) : null}

      {!comparar ? <section className="stack">
        <h2>{t('analysis.merchants')}</h2>
        {report.merchants.length === 0 ? <p className="muted">{t('analysis.noMerchants')}</p> : report.merchants.map((merchant) => (
          <div className="row-between" key={merchant.name}>
            <span>{displayText(merchant.name, null, true)} · {merchant.count}</span>
            <span className="money">{formatMoney(merchant.cents)}</span>
          </div>
        ))}
      </section> : null}

      {file?.kind === 'link' ? (
        <FileLink url={file.url} filename={file.filename} label={t('file.saveCsv')} onDone={() => { URL.revokeObjectURL(file.url); setFile(null) }} />
      ) : null}
      <div className="split">
        <button className="btn" type="button" data-testid="export-csv" onClick={() => void exportCsv(false)}>{t('analysis.csvSide')}</button>
        <button className="btn" type="button" onClick={() => void exportCsv(true)}>{t('analysis.csvBoth')}</button>
      </div>
      <div className="split">
        <button className="btn" type="button" onClick={() => go('/informe')}>{t('analysis.pdfSide')}</button>
        <button className="btn" type="button" onClick={() => go('/informe?ambos=1')}>{t('analysis.pdfBoth')}</button>
      </div>
    </div>
  )
}
