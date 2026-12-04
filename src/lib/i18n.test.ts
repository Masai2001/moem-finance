import { describe, expect, it } from 'vitest'
import { SEED_CATEGORIES } from './seed.ts'
import { detectLanguage, messageRows, messages, phraseKey, setActiveLocale, t } from './i18n.ts'
import { formatDay, formatMonthName } from './dates.ts'
import { formatMoney } from './money.ts'

describe('idiomas', () => {
  it('tiene la misma clave en inglés y en español, y ninguna vacía', () => {
    const enKeys = Object.keys(messages.en).sort()
    const esKeys = Object.keys(messages.es).sort()
    expect(esKeys).toEqual(enKeys)
    expect(enKeys).toEqual(messageRows.map((row) => row[0]).sort())
    for (const [key, en, es] of messageRows) {
      expect(en.trim().length, key).toBeGreaterThan(0)
      expect(es.trim().length, key).toBeGreaterThan(0)
      expect(messages.en[key]).toBe(en)
      expect(messages.es[key]).toBe(es)
    }
  })

  it('cubre cada categoría de semilla en los dos idiomas', () => {
    for (const category of SEED_CATEGORIES) {
      const key = `cat.${category.id}` as keyof typeof messages.en
      expect(messages.en[key], category.id).toBeTruthy()
      expect(messages.es[key], category.id).toBeTruthy()
    }
  })

  it('elige el idioma del teléfono y si no es inglés ni español usa español', () => {
    expect(detectLanguage(['en-US', 'es'])).toBe('en')
    expect(detectLanguage(['es-MX'])).toBe('es')
    expect(detectLanguage(['fr-FR', 'de'])).toBe('es')
    expect(detectLanguage(['pt-BR', 'en'])).toBe('en')
  })

  it('formatea fecha y dólares según el idioma', () => {
    setActiveLocale('es')
    expect(formatDay('2026-11-28')).toBe('28 nov 2026')
    expect(formatMonthName('2026-11-28')).toBe('noviembre')
    expect(formatMoney(176400)).toMatch(/1,764\.00/)
    expect(t('side.business')).toBe('Negocio')
    setActiveLocale('en')
    expect(formatDay('2026-11-28')).toBe('Nov 28, 2026')
    expect(formatMonthName('2026-11-28')).toBe('November')
    expect(formatMoney(176400)).toBe('$1,764.00')
    expect(t('side.business')).toBe('Business')
    expect(phraseKey('Nómina')).toBe('demo.payroll')
    expect(phraseKey('Payroll')).toBe('demo.payroll')
    setActiveLocale('es')
  })
})