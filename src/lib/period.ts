import {
  addDays,
  addMonthsKey,
  daysInclusive,
  endOfMonth,
  endOfWeek,
  formatDay,
  formatDayLong,
  formatDayShort,
  formatMonth,
  formatMonthName,
  monthKey,
  shiftMonth,
  startOfMonth,
  startOfWeek,
} from './dates.ts'
import type { PeriodMode, PeriodState } from './types.ts'
import { t } from './i18n.ts'
import { cap } from './text.ts'

export interface ResolvedPeriod {
  mode: PeriodMode
  start: string
  end: string
  prevStart: string
  prevEnd: string
  label: string
  title: string
  detail: string
}

export function formatSpan(start: string, end: string): string {
  if (start === end) return formatDay(start)
  if (start.slice(0, 7) === end.slice(0, 7)) {
    return `${Number(start.slice(8))}–${formatDayShort(end)} ${start.slice(0, 4)}`
  }
  if (start.slice(0, 4) === end.slice(0, 4)) {
    return `${formatDayShort(start)} – ${formatDayShort(end)} ${start.slice(0, 4)}`
  }
  return `${formatDay(start)} – ${formatDay(end)}`
}

export function resolvePeriod(state: PeriodState): ResolvedPeriod {
  if (state.mode === 'dia') {
    const start = state.anchor
    const prev = addDays(start, -1)
    return {
      mode: 'dia',
      start,
      end: start,
      prevStart: prev,
      prevEnd: prev,
      label: formatDayLong(start),
      title: formatDay(start),
      detail: formatDayLong(start),
    }
  }
  if (state.mode === 'semana') {
    const start = startOfWeek(state.anchor)
    const end = endOfWeek(state.anchor)
    return {
      mode: 'semana',
      start,
      end,
      prevStart: addDays(start, -7),
      prevEnd: addDays(end, -7),
      label: formatSpan(start, end),
      title: t('period.weekTitle'),
      detail: formatSpan(start, end),
    }
  }
  if (state.mode === 'rango') {
    let from = state.from
    let to = state.to
    if (from > to) [from, to] = [to, from]
    const days = daysInclusive(from, to)
    return {
      mode: 'rango',
      start: from,
      end: to,
      prevStart: addDays(from, -days),
      prevEnd: addDays(from, -1),
      label: formatSpan(from, to),
      title: t('period.rangeTitle'),
      detail: formatSpan(from, to),
    }
  }
  if (state.mode === 'trimestre') {
    const month = Number(state.anchor.slice(5, 7))
    const startMonth = Math.floor((month - 1) / 3) * 3 + 1
    const start = `${state.anchor.slice(0, 4)}-${String(startMonth).padStart(2, '0')}-01`
    const end = endOfMonth(shiftMonth(start, 2))
    const prevStart = shiftMonth(start, -3)
    return {
      mode: 'trimestre',
      start,
      end,
      prevStart,
      prevEnd: endOfMonth(shiftMonth(prevStart, 2)),
      label: formatSpan(start, end),
      title: t('period.quarter'),
      detail: formatSpan(start, end),
    }
  }
  if (state.mode === 'ano') {
    const year = state.anchor.slice(0, 4)
    const start = `${year}-01-01`
    const end = `${year}-12-31`
    const prev = String(Number(year) - 1)
    return {
      mode: 'ano',
      start,
      end,
      prevStart: `${prev}-01-01`,
      prevEnd: `${prev}-12-31`,
      label: year,
      title: year,
      detail: year,
    }
  }
  const start = startOfMonth(state.anchor)
  const end = endOfMonth(state.anchor)
  const prevAnchor = shiftMonth(start, -1)
  return {
    mode: 'mes',
    start,
    end,
    prevStart: startOfMonth(prevAnchor),
    prevEnd: endOfMonth(prevAnchor),
    label: formatSpan(start, end),
    title: cap(formatMonthName(start)),
    detail: formatMonth(start),
  }
}

export function shiftPeriod(state: PeriodState, dir: -1 | 1): PeriodState {
  if (state.mode === 'dia') return { ...state, anchor: addDays(state.anchor, dir) }
  if (state.mode === 'semana') return { ...state, anchor: addDays(state.anchor, dir * 7) }
  if (state.mode === 'mes') return { ...state, anchor: shiftMonth(state.anchor, dir) }
  if (state.mode === 'trimestre') return { ...state, anchor: shiftMonth(state.anchor, dir * 3) }
  if (state.mode === 'ano') return { ...state, anchor: shiftMonth(state.anchor, dir * 12) }
  const days = daysInclusive(state.from, state.to)
  const span = Math.max(1, days)
  return { ...state, from: addDays(state.from, dir * span), to: addDays(state.to, dir * span) }
}

export function goToToday(state: PeriodState, today: string): PeriodState {
  if (state.mode === 'rango') {
    const days = Math.max(1, daysInclusive(state.from, state.to))
    return { ...state, to: today, from: addDays(today, -(days - 1)) }
  }
  return { ...state, anchor: today }
}

export function sixMonthKeys(anchor: string): string[] {
  const end = monthKey(anchor)
  const keys: string[] = []
  for (let i = 5; i >= 0; i -= 1) keys.push(addMonthsKey(end, -i))
  return keys
}
