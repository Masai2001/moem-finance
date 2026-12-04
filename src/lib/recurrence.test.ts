import { describe, expect, it } from 'vitest'
import { dueDatesInMonth, linkPayments, weekdayMon1 } from './recurrence.ts'

describe('recurrencias', () => {
  it('cuenta los lunes de noviembre 2026', () => {
    expect(weekdayMon1('2026-11-02')).toBe(1)
    const dates = dueDatesInMonth({ frequency: 'semanal', dueDay: 1, dueMonth: null, anchor: null }, '2026-11')
    expect(dates).toEqual(['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'])
  })

  it('repite cada 14 días desde el ancla', () => {
    expect(dueDatesInMonth({ frequency: 'quincenal', dueDay: 1, dueMonth: null, anchor: '2026-11-03' }, '2026-11')).toEqual(['2026-11-03', '2026-11-17'])
  })

  it('ajusta el día 31 a febrero', () => {
    expect(dueDatesInMonth({ frequency: 'mensual', dueDay: 31, dueMonth: null, anchor: null }, '2026-02')).toEqual(['2026-02-28'])
    expect(dueDatesInMonth({ frequency: 'anual', dueDay: 15, dueMonth: 3, anchor: null }, '2026-03')).toEqual(['2026-03-15'])
    expect(dueDatesInMonth({ frequency: 'anual', dueDay: 15, dueMonth: 3, anchor: null }, '2026-04')).toEqual([])
  })

  it('marca pagado solo el vencimiento más cercano y no reutiliza el movimiento', () => {
    const links = linkPayments(['2026-11-02', '2026-11-16'], [
      { id: 'a', date: '2026-11-03' },
      { id: 'b', date: '2026-11-20' },
    ])
    expect(links).toEqual([
      { due: '2026-11-02', txId: 'a' },
      { due: '2026-11-16', txId: 'b' },
    ])
  })
})
