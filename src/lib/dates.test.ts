import { describe, expect, it } from 'vitest'
import { addDays, endOfMonth, endOfWeek, formatDay, startOfWeek, todayISO } from './dates.ts'
import { resolvePeriod } from './period.ts'

describe('fechas de Nueva York', () => {
  it('usa el calendario de America/New_York', () => {
    expect(todayISO(new Date('2026-11-29T03:00:00Z'))).toBe('2026-11-28')
    expect(todayISO(new Date('2026-11-28T04:30:00Z'))).toBe('2026-11-27')
  })

  it('la semana empieza el lunes', () => {
    expect(startOfWeek('2026-11-28')).toBe('2026-11-23')
    expect(endOfWeek('2026-11-29')).toBe('2026-11-29')
    expect(startOfWeek('2026-11-30')).toBe('2026-11-30')
    expect(endOfWeek('2026-01-01')).toBe('2026-01-04')
    expect(startOfWeek('2026-01-01')).toBe('2025-12-29')
  })

  it('cierra el mes y muestra 28 nov 2026', () => {
    expect(endOfMonth('2026-02-10')).toBe('2026-02-28')
    expect(endOfMonth('2024-02-10')).toBe('2024-02-29')
    expect(formatDay('2026-11-28')).toBe('28 nov 2026')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('resuelve mes, semana y día', () => {
    const month = resolvePeriod({ mode: 'mes', anchor: '2026-11-28', from: '2026-11-01', to: '2026-11-28' })
    expect(month.start).toBe('2026-11-01')
    expect(month.end).toBe('2026-11-30')
    expect(month.prevStart).toBe('2026-10-01')
    expect(month.title).toBe('Noviembre')
    const week = resolvePeriod({ mode: 'semana', anchor: '2026-11-28', from: '2026-11-01', to: '2026-11-28' })
    expect(week.start).toBe('2026-11-23')
    expect(week.end).toBe('2026-11-29')
  })
})
