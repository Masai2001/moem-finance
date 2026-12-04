import { useMemo, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useFinance } from '../finance.tsx'
import { formatDayShort, weekdayName } from '../lib/dates.ts'
import { formatMoney } from '../lib/money.ts'
import { resolvePeriod } from '../lib/period.ts'
import { filterTransactions, groupByDay, totalsOf } from '../lib/stats.ts'
import { go } from '../router.ts'
import type { TxType } from '../lib/types.ts'
import { Sheet } from '../ui.tsx'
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
          <p className="eyebrow">MOEM Finance</p>
          {onlyMissing || searching ? <h1>{onlyMissing ? 'Sin comprobante' : 'Búsqueda'}</h1> : null}
        </div>
        <button className="icon-btn" type="button" aria-label="Filtros" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal />
        </button>
      </header>
      <SideSwitch value={finance.side} onChange={finance.setSide} />
      {!onlyMissing && !searching ? <PeriodBar period={finance.period} onChange={finance.setPeriod} /> : null}
      {finance.side === 'negocio' ? <UnitChips units={finance.activeUnits} value={finance.unitFilter} onChange={finance.setUnitFilter} /> : null}
      <section className="summary" aria-label="Resumen">
        <div><span className="lbl">Ingresos</span><span className="money income">{formatMoney(totals.income)}</span></div>
        <div><span className="lbl">Gastos</span><span className="money expense">{formatMoney(totals.expense)}</span></div>
        <div className="net"><span className="lbl">Balance</span><span className="money">{formatMoney(totals.net)}</span></div>
      </section>
      <p className="muted">Total general: ingresos {formatMoney(general.income)} · gastos {formatMoney(general.expense)} · balance {formatMoney(general.net)}</p>
      <input className="field" data-testid="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar comercio, nota o cuenta" />
      {searching ? <p className="muted">La búsqueda mira todos los meses.</p> : null}
      {missingCount > 0 && !onlyMissing ? (
        <button className="banner" type="button" data-testid="missing-proof" onClick={() => setOnlyMissing(true)}>
          {missingCount} sin comprobante
        </button>
      ) : null}
      {onlyMissing ? (
        <div className="banner row">
          <span>Solo faltan fotos</span>
          <button className="btn" type="button" onClick={() => setOnlyMissing(false)}>Volver</button>
        </div>
      ) : null}
      {finance.transactions.filter((tx) => tx.side === finance.side).length === 0 && finance.transactions.length > 0 && !searching && !onlyMissing ? (
        <p className="muted">Todavía no hay movimientos de {finance.side === 'negocio' ? 'Negocio' : 'Personal'}.</p>
      ) : null}
      {finance.transactions.length === 0 ? (
        <div className="card">
          <h2>Nada registrado</h2>
          <p>Toca + y empieza por la foto del recibo, ticket o captura.</p>
          <DemoButton />
        </div>
      ) : null}
      {finance.transactions.length > 0 && groups.length === 0 ? <p className="muted">Nada en este periodo.</p> : null}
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
              return (
                <button key={tx.id} className="tx" type="button" data-testid="tx-row" onClick={() => go(`/m/${tx.id}`)}>
                  <span className="tx-main">
                    <span className="tx-merchant">{tx.merchant || 'Sin nombre'}</span>
                    <span className="tx-meta">{finance.categoryName(tx.categoryId)} · {tx.side === 'negocio' ? (unit?.shortName ?? 'Negocio') : 'Personal'}{tx.account ? ` · ${tx.account}` : ''}</span>
                    {tx.photoCount === 0 ? <span className="missing">Sin comprobante</span> : <span className="tx-meta">{tx.photoCount === 1 ? '1 foto' : `${tx.photoCount} fotos`}</span>}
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
      <Sheet open={filtersOpen} title="Filtros" onClose={() => setFiltersOpen(false)}>
        <label className="field-block">Tipo
          <select className="field" value={type} onChange={(event) => setType(event.target.value as 'todos' | TxType)}>
            <option value="todos">Todos</option>
            <option value="gasto">Gastos</option>
            <option value="ingreso">Ingresos</option>
          </select>
        </label>
        <label className="field-block">Categoría
          <select className="field" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="todas">Todas</option>
            {finance.categories.filter((category) => category.archived === 0).map((category) => (
              <option key={category.id} value={category.id}>{category.name} · {category.type}</option>
            ))}
          </select>
        </label>
        <label className="field-block">Cuenta
          <select className="field" value={account} onChange={(event) => setAccount(event.target.value)}>
            <option value="todas">Todas</option>
            {accounts.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label className="field-block">Comprobante
          <select className="field" value={proof} onChange={(event) => setProof(event.target.value as 'todos' | 'con' | 'sin')}>
            <option value="todos">Todos</option>
            <option value="con">Con foto</option>
            <option value="sin">Sin comprobante</option>
          </select>
        </label>
        <button className="btn" type="button" onClick={() => { setType('todos'); setCategoryId('todas'); setAccount('todas'); setProof('todos') }}>
          Limpiar{filterCount ? ` (${filterCount})` : ''}
        </button>
      </Sheet>
    </div>
  )
}
