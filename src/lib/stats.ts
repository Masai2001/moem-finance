import { defaultAvatar } from './glyphs.ts'
import { addDays, eachDate, endOfMonth, formatDayShort, formatMonthShort, monthKey, startOfMonth, startOfWeek } from './dates.ts'
import { t } from './i18n.ts'
import { resolvePeriod, sixMonthKeys, type ResolvedPeriod } from './period.ts'
import { normalize } from './text.ts'
import type { Category, PeriodState, Side, Transaction, TxType, Unit } from './types.ts'

export const BAR_COLORS = ['#1f7a5c', '#c46b2c', '#2f6f8f', '#8d3d32', '#6b5b95', '#3f7d4e', '#b0893e', '#4d6a5b', '#a34b6b', '#3d5a80']

export interface Totals {
  income: number
  expense: number
  net: number
  count: number
}

export interface TrendPoint {
  key: string
  label: string
  income: number
  expense: number
}

export interface CatRow {
  id: string
  name: string
  cents: number
  color: string
  icon?: string
}

export interface UnitRow {
  id: string
  name: string
  shortName: string
  kind: Unit['kind']
  color: string
  income: number
  expense: number
  net: number
}

export interface Report {
  range: ResolvedPeriod
  current: Totals
  previous: Totals
  items: Transaction[]
  expenseCategories: CatRow[]
  incomeCategories: CatRow[]
  units: UnitRow[]
  pnl: UnitRow[]
  personalExpense: number
  merchants: { name: string; cents: number; count: number }[]
  trend: TrendPoint[]
  trendTitle: string
  sixMonths: TrendPoint[] | null
}

export interface ListQuery {
  start: string | null
  end: string | null
  side: Side | 'todas'
  unitId: string
  type: 'todos' | TxType
  categoryId: string
  account: string
  proof: 'todos' | 'con' | 'sin'
  q: string
  categories: Category[]
  units: Unit[]
}

export interface DayGroup {
  date: string
  items: Transaction[]
  income: number
  expense: number
}

export function totalsOf(txs: Transaction[]): Totals {
  let income = 0
  let expense = 0
  for (const tx of txs) {
    if (tx.type === 'ingreso') income += tx.amountCents
    else expense += tx.amountCents
  }
  return { income, expense, net: income - expense, count: txs.length }
}

function pick(txs: Transaction[], start: string, end: string, side: Side | 'todas', unitId: string): Transaction[] {
  return txs.filter((tx) => tx.date >= start && tx.date <= end && (side === 'todas' || tx.side === side) && (unitId === 'todas' || tx.unitId === unitId))
}

function categoriesOf(txs: Transaction[], categories: Category[], type: TxType): CatRow[] {
  return categories
    .filter((category) => category.type === type)
    .map((category) => {
      const avatar = defaultAvatar(category.id)
      return {
      id: category.id,
      name: category.name,
      cents: txs.filter((tx) => tx.type === type && tx.categoryId === category.id).reduce((sum, tx) => sum + tx.amountCents, 0),
      color: category.color || avatar.color,
      icon: category.icon || avatar.icon,
      }
    })
    .filter((row) => row.cents > 0)
    .sort((a, b) => b.cents - a.cents)
}

function points(txs: Transaction[], keys: { key: string; label: string; start: string; end: string }[], side: Side | 'todas', unitId: string): TrendPoint[] {
  return keys.map((bucket) => {
    const totals = totalsOf(pick(txs, bucket.start, bucket.end, side, unitId))
    return { key: bucket.key, label: bucket.label, income: totals.income, expense: totals.expense }
  })
}

function unitRows(items: Transaction[], units: Unit[]): UnitRow[] {
  const relevant = units.filter((unit) => unit.archived === 0 || items.some((tx) => tx.unitId === unit.id))
  return relevant
    .slice()
    .sort((a, b) => a.sort - b.sort)
    .map((unit) => {
      const totals = totalsOf(items.filter((tx) => tx.unitId === unit.id))
      return {
        id: unit.id,
        name: unit.name,
        shortName: unit.shortName,
        kind: unit.kind,
        color: unit.color,
        income: totals.income,
        expense: totals.expense,
        net: totals.net,
      }
    })
}

export function buildReport(txs: Transaction[], categories: Category[], units: Unit[], period: PeriodState, unitId: string, side: Side | 'todas' = 'todas'): Report {
  const range = resolvePeriod(period)
  const items = pick(txs, range.start, range.end, side, unitId)
  const rows = unitRows(items, units)
  let trendKeys: { key: string; label: string; start: string; end: string }[] = []
  let trendTitle = t('trend.base')
  if (range.mode === 'dia') {
    trendTitle = t('trend.sevenDays')
    const start = addDays(range.start, -6)
    trendKeys = eachDate(start, range.start).map((date) => ({ key: date, label: formatDayShort(date).split(' ')[0], start: date, end: date }))
  } else if (range.mode === 'semana' || (range.mode === 'rango' && range.end <= addDays(range.start, 13))) {
    trendTitle = t('trend.byDay')
    trendKeys = eachDate(range.start, range.end).map((date) => ({ key: date, label: String(Number(date.slice(8))), start: date, end: date }))
  } else if (range.mode === 'mes' || (range.mode === 'rango' && range.end <= addDays(range.start, 62))) {
    trendTitle = range.mode === 'mes' ? t('trend.byDay') : t('trend.byWeek')
    if (range.mode === 'mes') {
      trendKeys = eachDate(range.start, range.end).map((date) => ({ key: date, label: String(Number(date.slice(8))), start: date, end: date }))
    } else {
      let cursor = startOfWeek(range.start)
      while (cursor <= range.end) {
        const end = addDays(cursor, 6)
        trendKeys.push({ key: cursor, label: formatDayShort(cursor < range.start ? range.start : cursor).split(' ')[0], start: cursor < range.start ? range.start : cursor, end: end > range.end ? range.end : end })
        cursor = addDays(cursor, 7)
      }
    }
  } else {
    trendTitle = t('trend.byMonth')
    let cursor = monthKey(range.start)
    const last = monthKey(range.end)
    while (cursor <= last) {
      const start = startOfMonth(`${cursor}-01`)
      const end = endOfMonth(start)
      trendKeys.push({
        key: cursor,
        label: formatMonthShort(cursor),
        start: start < range.start ? range.start : start,
        end: end > range.end ? range.end : end,
      })
      const [y, m] = cursor.split('-').map(Number)
      const next = new Date(Date.UTC(y, m, 1))
      cursor = next.toISOString().slice(0, 7)
    }
  }
  const six = range.mode === 'mes'
    ? sixMonthKeys(range.start).map((key) => {
        const start = `${key}-01`
        return { key, label: formatMonthShort(key), start, end: endOfMonth(start) }
      })
    : null
  const expenseItems = items.filter((tx) => tx.type === 'gasto')
  const merchantMap = new Map<string, { name: string; cents: number; count: number }>()
  for (const tx of expenseItems) {
    const key = normalize(tx.merchant) || 'sin nombre'
    const current = merchantMap.get(key)
    if (!current) merchantMap.set(key, { name: tx.merchant.trim() || 'Sin nombre', cents: tx.amountCents, count: 1 })
    else {
      current.cents += tx.amountCents
      current.count += 1
    }
  }
  return {
    range,
    current: totalsOf(items),
    previous: totalsOf(pick(txs, range.prevStart, range.prevEnd, side, unitId)),
    items,
    expenseCategories: categoriesOf(items, categories, 'gasto'),
    incomeCategories: categoriesOf(items, categories, 'ingreso'),
    units: rows,
    pnl: rows.filter((row) => row.kind === 'negocio'),
    personalExpense: rows.filter((row) => row.kind === 'personal').reduce((sum, row) => sum + row.expense, 0),
    merchants: [...merchantMap.values()].sort((a, b) => b.cents - a.cents).slice(0, 5),
    trend: points(txs, trendKeys, side, unitId),
    trendTitle,
    sixMonths: six ? points(txs, six, side, unitId) : null,
  }
}

export function filterTransactions(txs: Transaction[], query: ListQuery): Transaction[] {
  const q = normalize(query.q)
  const categoryNames = new Map(query.categories.map((category) => [category.id, normalize(category.name)]))
  const unitNames = new Map(query.units.map((unit) => [unit.id, normalize(`${unit.name} ${unit.shortName}`)]))
  return txs.filter((tx) => {
    if (query.start && tx.date < query.start) return false
    if (query.end && tx.date > query.end) return false
    if (query.side !== 'todas' && tx.side !== query.side) return false
    if (query.unitId !== 'todas' && tx.unitId !== query.unitId) return false
    if (query.type !== 'todos' && tx.type !== query.type) return false
    if (query.categoryId !== 'todas' && tx.categoryId !== query.categoryId) return false
    if (query.account !== 'todas' && tx.account !== query.account) return false
    if (query.proof === 'con' && tx.photoCount === 0) return false
    if (query.proof === 'sin' && tx.photoCount > 0) return false
    if (!q) return true
    const haystack = normalize(`${tx.merchant} ${tx.notes} ${tx.account} ${categoryNames.get(tx.categoryId) ?? ''} ${tx.unitId ? (unitNames.get(tx.unitId) ?? '') : ''}`)
    return haystack.includes(q)
  })
}

export function groupByDay(txs: Transaction[]): DayGroup[] {
  const map = new Map<string, Transaction[]>()
  for (const tx of txs) {
    const list = map.get(tx.date)
    if (list) list.push(tx)
    else map.set(tx.date, [tx])
  }
  return [...map.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => {
      const sorted = items.slice().sort((a, b) => b.createdAt - a.createdAt)
      const totals = totalsOf(sorted)
      return { date, items: sorted, income: totals.income, expense: totals.expense }
    })
}

export function spentInMonth(txs: Transaction[], categoryId: string, month: string): number {
  const start = `${month}-01`
  const end = endOfMonth(start)
  return txs
    .filter((tx) => tx.type === 'gasto' && tx.categoryId === categoryId && tx.date >= start && tx.date <= end)
    .reduce((sum, tx) => sum + tx.amountCents, 0)
}
