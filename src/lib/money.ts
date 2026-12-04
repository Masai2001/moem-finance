import { getActiveLocale } from './i18n.ts'

export function formatMoney(cents: number): string {
  const locale = getActiveLocale() === 'en' ? 'en-US' : 'es-US'
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(cents / 100)
}

export function formatAmountInput(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function parseAmountToCents(input: string): number | null {
  let text = input.trim().replace(/\s/g, '').replace(/\$/g, '').replace(/usd/gi, '')
  if (!text) return null
  text = text.replace(/^\+/, '')
  if (text.includes(',') && text.includes('.')) {
    if (text.lastIndexOf(',') > text.lastIndexOf('.')) text = text.replace(/\./g, '').replace(',', '.')
    else text = text.replace(/,/g, '')
  } else if (text.includes(',')) {
    const parts = text.split(',')
    if (parts.length === 2 && parts[1].length > 0 && parts[1].length <= 2) {
      text = `${parts[0].replace(/\./g, '')}.${parts[1]}`
    } else {
      text = text.replace(/,/g, '')
    }
  }
  if (text.endsWith('.')) text = text.slice(0, -1)
  if (text.startsWith('.')) text = `0${text}`
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null
  const [whole, frac = ''] = text.split('.')
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, '0').slice(0, 2))
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 10_000_000_00) return null
  return cents
}
