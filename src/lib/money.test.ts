import { describe, expect, it } from 'vitest'
import { formatMoney, parseAmountToCents } from './money.ts'

describe('dinero', () => {
  it('lee montos de Estados Unidos y con coma decimal', () => {
    expect(parseAmountToCents('86.42')).toBe(8642)
    expect(parseAmountToCents('$1,234.56')).toBe(123456)
    expect(parseAmountToCents('12,50')).toBe(1250)
    expect(parseAmountToCents('1.234,56')).toBe(123456)
    expect(parseAmountToCents('12.')).toBe(1200)
    expect(parseAmountToCents('0')).toBeNull()
    expect(parseAmountToCents('')).toBeNull()
    expect(parseAmountToCents('12.345')).toBeNull()
  })

  it('formatea dólares', () => {
    expect(formatMoney(8642)).toBe('$86.42')
    expect(formatMoney(-35000)).toBe('-$350.00')
  })
})
