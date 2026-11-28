import { describe, expect, it } from 'vitest'
import { parseReceiptText } from './ocrParse.ts'

const today = '2026-11-28'

describe('lectura de comprobantes', () => {
  it('lee un recibo con total al final', () => {
    const result = parseReceiptText(`HOME DEPOT
123 MAIN ST
ORLANDO FL
11/28/2026
SCREWS 4.12
SUBTOTAL 16.52
TAX 1.16
TOTAL
$17.68`, today)
    expect(result.amountCents).toBe(1768)
    expect(result.merchant).toBe('Home Depot')
    expect(result.date).toBe('2026-11-28')
  })

  it('no confunde el saldo con el envío de Zelle', () => {
    const result = parseReceiptText(`Checking
Available balance
$4,221.19
Zelle
You sent $40.00 to
Ana
11/28/2026`, today)
    expect(result.amountCents).toBe(4000)
    expect(result.merchant).toBe('Zelle · Ana')
    expect(result.date).toBe('2026-11-28')
  })

  it('lee un Zelle recibido en varias líneas', () => {
    const result = parseReceiptText(`Zelle
$350.00
Received from
Angela Ruiz
November 28, 2026`, today)
    expect(result.amountCents).toBe(35000)
    expect(result.merchant).toBe('Zelle · Angela Ruiz')
    expect(result.date).toBe('2026-11-28')
  })

  it('entiende fechas en español y día/mes cuando el mes no cabe', () => {
    expect(parseReceiptText('PUBLIX\n28/11/2026\nTOTAL\n45.20', today).date).toBe('2026-11-28')
    expect(parseReceiptText('PUBLIX\n28 nov 2026\nTOTAL $12.00', today).date).toBe('2026-11-28')
    expect(parseReceiptText('TOTAL $1,234.50\n11/02/26', today).amountCents).toBe(123450)
  })
})
