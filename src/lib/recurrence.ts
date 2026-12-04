import { addDays, daysInclusive, endOfMonth, parts } from './dates.ts'
import type { PayFrequency } from './types.ts'

export interface Schedule {
  frequency: PayFrequency
  dueDay: number
  dueMonth: number | null
  anchor: string | null
}

export function weekdayMon1(iso: string): number {
  const { y, m, d } = parts(iso)
  const sunday0 = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return sunday0 === 0 ? 7 : sunday0
}

function eachDay(start: string, end: string): string[] {
  const out: string[] = []
  let cursor = start
  while (cursor <= end && out.length < 40) {
    out.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return out
}

export function dueDatesInMonth(schedule: Schedule, month: string): string[] {
  const start = `${month}-01`
  const end = endOfMonth(start)
  const days = eachDay(start, end)
  if (schedule.frequency === 'semanal') {
    const weekday = Math.min(7, Math.max(1, schedule.dueDay))
    return days.filter((iso) => weekdayMon1(iso) === weekday)
  }
  if (schedule.frequency === 'quincenal') {
    const anchor = schedule.anchor ?? start
    return days.filter((iso) => {
      if (iso < anchor) return false
      return (daysInclusive(anchor, iso) - 1) % 14 === 0
    })
  }
  const last = Number(end.slice(8))
  const day = Math.min(last, Math.max(1, schedule.dueDay || 1))
  const date = `${month}-${String(day).padStart(2, '0')}`
  if (schedule.frequency === 'anual' && schedule.dueMonth !== Number(month.slice(5, 7))) return []
  return [date]
}

export interface PayLink {
  due: string
  txId: string | null
}

export function linkPayments(dues: string[], txs: { id: string; date: string }[]): PayLink[] {
  const pool = txs.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
  const used = new Set<string>()
  return dues.map((due) => {
    const month = due.slice(0, 7)
    let best: { id: string; date: string } | null = null
    let bestDist = Number.POSITIVE_INFINITY
    for (const tx of pool) {
      if (used.has(tx.id) || tx.date.slice(0, 7) !== month) continue
      const dist = Math.abs(daysInclusive(due, tx.date) - 1)
      if (dist < bestDist) {
        best = tx
        bestDist = dist
      }
    }
    if (best) used.add(best.id)
    return { due, txId: best?.id ?? null }
  })
}
