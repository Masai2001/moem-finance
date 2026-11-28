import { TZ } from './types.ts'

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function parts(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m, d }
}

export function addDays(iso: string, days: number): string {
  const { y, m, d } = parts(iso)
  const utc = new Date(Date.UTC(y, m - 1, d))
  utc.setUTCDate(utc.getUTCDate() + days)
  return utc.toISOString().slice(0, 10)
}

export function shiftMonth(iso: string, delta: number): string {
  const { y, m, d } = parts(iso)
  const cursor = new Date(Date.UTC(y, m - 1 + delta, 1))
  const year = cursor.getUTCFullYear()
  const month = cursor.getUTCMonth() + 1
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const day = Math.min(d, last)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function startOfWeek(iso: string): string {
  const { y, m, d } = parts(iso)
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  const diff = weekday === 0 ? -6 : 1 - weekday
  return addDays(iso, diff)
}

export function endOfWeek(iso: string): string {
  return addDays(startOfWeek(iso), 6)
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

export function endOfMonth(iso: string): string {
  const { y, m } = parts(iso)
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return `${iso.slice(0, 8)}${String(last).padStart(2, '0')}`
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

export function addMonthsKey(ym: string, delta: number): string {
  return shiftMonth(`${ym}-01`, delta).slice(0, 7)
}

export function weekdayName(iso: string): string {
  const { y, m, d } = parts(iso)
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
}

export function formatDay(iso: string): string {
  const { y, m, d } = parts(iso)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

export function formatDayShort(iso: string): string {
  const { m, d } = parts(iso)
  return `${d} ${MONTHS[m - 1]}`
}

export function formatDayLong(iso: string): string {
  return `${weekdayName(iso)} ${formatDay(iso)}`
}

export function formatMonth(ymOrIso: string): string {
  const ym = ymOrIso.slice(0, 7)
  const [y, m] = ym.split('-').map(Number)
  return `${MONTHS_LONG[m - 1]} ${y}`
}

export function formatMonthName(ymOrIso: string): string {
  const m = Number(ymOrIso.slice(5, 7))
  return MONTHS_LONG[m - 1]
}

export function formatMonthShort(ymOrIso: string): string {
  const m = Number(ymOrIso.slice(5, 7))
  return MONTHS[m - 1]
}

export function daysInclusive(start: string, end: string): number {
  const a = Date.parse(`${start}T00:00:00Z`)
  const b = Date.parse(`${end}T00:00:00Z`)
  return Math.round((b - a) / 86_400_000) + 1
}

export function eachDate(start: string, end: string): string[] {
  const out: string[] = []
  let cursor = start
  while (cursor <= end && out.length < 400) {
    out.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return out
}

export function usDate(iso: string): string {
  const { y, m, d } = parts(iso)
  return `${m}/${d}/${y}`
}
