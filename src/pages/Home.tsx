import { useMemo, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useFinance } from '../finance.tsx'
import { formatDayShort, weekdayName } from '../lib/dates.ts'
import { Avatar } from '../avatar.tsx'
import { resolveAvatar } from '../lib/avatar.ts'
import { accountLabel, categoryLabel, displayText, sideLabel, t, typeLabel } from '../lib/i18n.ts'
import { formatMoney } from '../lib/money.ts'
import { resolvePeriod } from '../lib/period.ts'
import { filterTransactions, groupByDay, totalsOf } from '../lib/stats.ts'
import { go } from '../router.ts'
import type { TxType } from '../lib/types.ts'
import { Sheet } from '../ui.tsx'
import { BrandLockup } from '../brand.tsx'
import { DemoButton } from './DemoButton.tsx'
import { PeriodBar, SideSwitch, UnitChips } from './PeriodBar.tsx'

export function HomePage() {
  const finance = useFinance()
  const [query, setQuery] = useState('')
  const [type, setType] = useState<'todos' | TxType>('todos')
  const [categoryId, setCategoryId] = useState('todas')
  const [account, setAccount] = useState('todas')
  const [proof, setProof] = useState<'todos' | 'con' | 'sin'>('todos')
  const [onlyMissing, setOnlyMissing] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const range = resolvePeriod(finance.period)
  const missingCount = finance.transactions.filter((tx) => tx.photoCount === 0 && tx.side === finance.side).length
  const searching = query.trim().length > 0
  const visible = useMemo(() => filterTransactions(finance.transactions, {
    start: onlyMissing || searching ? null : range.start,
    end: onlyMissing || searching ? null : range.end,
    side: finance.side,
    unitId: finance.side === 'negocio' ? finance.unitFilter : 'todas',
    type,
    categoryId,
    account,
    proof: onlyMissing ? 'sin' : proof,
    q: query,
    categories: finance.categories,
    units: finance.units,
  }), [account, categoryId, finance.categories, finance.side, finance.transactions, finance.unitFilter, finance.units, onlyMissing, proof, query, range.end, range.start, searching, type])
  const general = useMemo(() => totalsOf(filterTransactions(finance.transactions, {
    start: onlyMissing || searching ? null : range.start,
    end: onlyMissing || searching ? null : range.end,
    side: 'todas',
    unitId: 'todas',
    type: 'todos',
    categoryId: 'todas',
    account: 'todas',
    proof: 'todos',
    q: '',
    categories: finance.categories,
    units: finance.units,
  })), [finance.categories, finance.transactions, finance.units, onlyMissing, range.end, range.start, searching])
  const totals = totalsOf(visible)
  const groups = groupByDay(visible)
  const filterCount = [type !== 'todos', categoryId !== 'todas', account !== 'todas', proof !== 'todos'].filter(Boolean).length
  const accounts = [...new Set(finance.transactions.map((tx) => tx.account).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <BrandLockup />
          {onlyMissing || searching ? <h1>{onlyMissing ? t('home.noProof') : t('home.filters')}</h1> : null}
        </div>
        <button className="icon-btn" type="button" aria-label={t('home.filters')} onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal />
        </button>
      </header>
      <SideSwitch value={finance.side} onChange={finance.setSide} />
      {!onlyMissing && !searching ? <PeriodBar period={finance.period} onChange={finance.setPeriod} /> : null}
      {finance.side === 'negocio' ? <UnitChips units={finance.activeUnits} value={finance.unitFilter} onChange={finance.setUnitFilter} /> : null}
      <section className="summary" aria-label={t('home.summary')}>
        <div><span className="lbl">{t('home.income')}</span><span className="money income">{formatMoney(totals.income)}</span></div>
        <div><span className="lbl">{t('home.expense')}</span><span className="money expense">{formatMoney(totals.expense)}</span></div>
        <div className="net"><span className="lbl">{t('home.balance')}</span><span className="money">{formatMoney(totals.net)}</span></div>
      </section>
      <p className="muted">{t('home.grand', { income: formatMoney(general.income), expense: formatMoney(general.expense), balance: formatMoney(general.net) })}</p>
      <input className="field" data-testid="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('home.search')} />
      {searching ? <p className="muted">{t('home.searchHint')}</p> : null}
      {missingCount > 0 && !onlyMissing ? (
        <button className="banner" type="button" data-testid="missing-proof" onClick={() => setOnlyMissing(true)}>
          {t('home.missingCount', { count: missingCount })}
        </button>
      ) : null}
      {onlyMissing ? (
        <div className="banner row">
          <span>{t('home.onlyMissing')}</span>
          <button className="btn" type="button" onClick={() => setOnlyMissing(false)}>{t('home.back')}</button>
        </div>
      ) : null}
      {finance.transactions.filter((tx) => tx.side === finance.side).length === 0 && finance.transactions.length > 0 && !searching && !onlyMissing ? (
        <p className="muted">{t('home.noSide', { side: sideLabel(finance.side) })}</p>
      ) : null}
      {finance.transactions.length === 0 ? (
        <div className="card">
          <h2>{t('home.emptyTitle')}</h2>
          <p>{t('home.emptyBody')}</p>
          <DemoButton />
        </div>
      ) : null}
      {finance.transactions.length > 0 && groups.length === 0 ? <p className="muted">{t('home.nonePeriod')}</p> : null}
      <div className="stack" data-testid="tx-list">
        {groups.map((group) => (
          <section key={group.date} className="stack">
            <div className="day">
              <div>
                <div className="day-name">{weekdayName(group.date)}</div>
                <div className="muted">{formatDayShort(group.date)}</div>
              </div>
              <div className="day-totals">
                {group.expense > 0 ? <div className="expense">−{formatMoney(group.expense)}</div> : null}
                {group.income > 0 ? <div className="income">+{formatMoney(group.income)}</div> : null}
              </div>
            </div>
            {group.items.map((tx) => {
              const unit = finance.unitOf(tx.unitId)
              const look = resolveAvatar(tx, finance.categories, finance.sources, finance.fixedExpenses)
              return (
                <button key={tx.id} className="tx" type="button" data-testid="tx-row" onClick={() => go(`/m/${tx.id}`)}>
                  <span className="tx-main" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Avatar icon={look.icon} color={look.color} label={finance.categoryName(tx.categoryId)} size={40} />
                    <span>
                    <span className="tx-merchant">{displayText(tx.merchant, tx.labelKey, tx.demo === 1) || t('home.unnamed')}</span>
                    <span className="tx-meta">{finance.categoryName(tx.categoryId)} · {tx.side === 'negocio' ? (unit ? finance.unitTitle(unit) : sideLabel('negocio')) : sideLabel('personal')}{tx.account ? ` · ${accountLabel(tx.account)}` : ''}</span>
                    {tx.photoCount === 0 ? <span className="missing">{t('home.noProof')}</span> : <span className="tx-meta">{tx.photoCount === 1 ? t('home.onePhoto') : t('home.photos', { count: tx.photoCount })}</span>}
                    </span>
                  </span>
                  <span className={tx.type === 'ingreso' ? 'money income' : 'money expense'}>
                    {tx.type === 'ingreso' ? '+' : ''}{formatMoney(tx.amountCents)}
                  </span>
                </button>
              )
            })}
          </section>
        ))}
      </div>
      <Sheet open={filtersOpen} title={t('filters.title')} onClose={() => setFiltersOpen(false)}>
        <label className="field-block">{t('filters.type')}
          <select className="field" value={type} onChange={(event) => setType(event.target.value as 'todos' | TxType)}>
            <option value="todos">{t('filters.all')}</option>
            <option value="gasto">{t('filters.expenses')}</option>
            <option value="ingreso">{t('filters.income')}</option>
          </select>
        </label>
        <label className="field-block">{t('filters.category')}
          <select className="field" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="todas">{t('filters.allCategories')}</option>
            {finance.categories.filter((category) => category.archived === 0).map((category) => (
              <option key={category.id} value={category.id}>{categoryLabel(category.id, category.name)} · {typeLabel(category.type)}</option>
            ))}
          </select>
        </label>
        <label className="field-block">{t('filters.account')}
          <select className="field" value={account} onChange={(event) => setAccount(event.target.value)}>
            <option value="todas">{t('filters.allAccounts')}</option>
            {accounts.map((name) => <option key={name} value={name}>{accountLabel(name)}</option>)}
          </select>
        </label>
        <label className="field-block">{t('filters.proof')}
          <select className="field" value={proof} onChange={(event) => setProof(event.target.value as 'todos' | 'con' | 'sin')}>
            <option value="todos">{t('filters.all')}</option>
            <option value="con">{t('filters.withPhoto')}</option>
            <option value="sin">{t('home.noProof')}</option>
          </select>
        </label>
        <button className="btn" type="button" onClick={() => { setType('todos'); setCategoryId('todas'); setAccount('todas'); setProof('todos') }}>
          {t('filters.clear')}{filterCount ? ` (${filterCount})` : ''}
        </button>
      </Sheet>
    </div>
  )
}
