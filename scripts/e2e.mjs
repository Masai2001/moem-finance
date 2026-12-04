import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'

const base = 'http://127.0.0.1:43123/moem-finance'
const out = '/opt/cursor/artifacts'
await mkdir(out, { recursive: true })

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'es-US',
  timezoneId: 'America/New_York',
  userAgent: devices['Pixel 7'].userAgent,
})
const page = await context.newPage()
page.setDefaultTimeout(90000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
await page.addInitScript(() => {
  localStorage.setItem('moem-finance-theme', 'light')
  localStorage.setItem('moem-finance-lang', 'es')
})
await page.goto(`${base}/`)
await page.getByTestId('load-demo').click()
await page.getByTestId('demo-confirm').click()
await page.getByText('Home Depot').first().waitFor()
await page.getByTestId('missing-proof').waitFor()
await page.getByRole('status').waitFor({ state: 'hidden' })
await page.screenshot({ path: `${out}/home_lista.png` })

await page.getByTestId('fab-add').click()
await page.getByRole('button', { name: 'Tomar foto' }).waitFor()
await page.getByTestId('gallery-input').setInputFiles('/tmp/recibo-home-depot.png')
await page.getByTestId('photo-thumb').waitFor()
await page.waitForFunction(() => {
  const amount = document.querySelector('[data-testid="amount-input"]')
  const category = document.querySelector('[data-testid="category-materiales"]')
  return amount instanceof HTMLInputElement && amount.value === '47.82' && category?.className.includes('on')
})
const merchant = await page.getByTestId('merchant-input').inputValue()
const date = await page.getByTestId('date-input').inputValue()
if (!/home depot/i.test(merchant)) throw new Error(`Comercio OCR: ${merchant}`)
if (date !== '2026-11-28') throw new Error(`Fecha OCR: ${date}`)
const materiales = await page.getByTestId('category-materiales').getAttribute('class')
const handyman = await page.getByTestId('unit-handyman').getAttribute('class')
if (!materiales?.includes('on') || !handyman?.includes('on')) {
  throw new Error(`Categoría no sugerida: ${materiales} / ${handyman}`)
}
await page.getByRole('status').waitFor({ state: 'hidden' }).catch(() => undefined)
await page.screenshot({ path: `${out}/alta_con_recibo.png` })
await page.getByTestId('save-tx').click()
await page.getByText('Gasto guardado').waitFor()
await page.getByText('Home Depot').first().waitFor()

await page.getByTestId('fab-add').click()
await page.getByTestId('type-gasto').click()
await page.getByTestId('amount-input').fill('4.50')
await page.getByTestId('merchant-input').fill('Café de prueba')
await page.getByTestId('side-personal').click()
await page.getByTestId('category-comida').click()
await page.getByTestId('save-tx').click()
await page.getByTestId('confirm-missing').click()
await page.locator('[data-testid="tx-row"]', { hasText: 'Café de prueba' }).click()
await page.waitForFunction(() => location.hash.startsWith('#/m/'))
await page.getByRole('heading', { name: /\$5\.00|\$4\.50/ }).waitFor()
await page.getByText('Sin comprobante', { exact: true }).waitFor()
await page.getByRole('button', { name: 'Editar' }).click()
await page.getByTestId('amount-input').fill('5.00')
await page.getByTestId('save-tx').click()
await page.getByText('Cambios guardados').waitFor()
await page.getByRole('button', { name: 'Eliminar' }).click()
await page.getByRole('button', { name: 'Eliminar' }).last().click()
await page.getByText('Movimiento eliminado').waitFor()

await page.getByTestId('nav-analysis').click()
await page.getByText('Resultado del negocio').waitFor()
await page.getByText('Handyman').first().waitFor()
await page.getByRole('status').waitFor({ state: 'hidden' }).catch(() => undefined)
await page.screenshot({ path: `${out}/analisis.png` })

await page.getByTestId('export-csv').click()
const csvDownload = page.waitForEvent('download')
await page.getByRole('link', { name: 'Guardar CSV' }).click()
const csv = await csvDownload
if (!csv.suggestedFilename().endsWith('.csv')) throw new Error(csv.suggestedFilename())

await page.getByTestId('nav-settings').click()
await page.getByRole('link', { name: 'Respaldo' }).click()
const zipPromise = page.waitForEvent('download')
await page.getByTestId('export-backup').click()
await page.getByRole('link', { name: 'Guardar ZIP' }).click()
const zip = await zipPromise
await zip.saveAs('/tmp/moem-finance-backup-e2e.zip')

await page.getByRole('button', { name: 'Volver' }).click()
await page.getByTestId('clear-data').click()
await page.getByTestId('clear-confirm').click()
await page.getByText('Movimientos borrados').waitFor()
await page.getByRole('link', { name: 'Respaldo' }).click()
await page.getByTestId('import-backup').setInputFiles('/tmp/moem-finance-backup-e2e.zip')
await page.getByTestId('confirm-import').click()
await page.getByText(/Listo:/).waitFor()
await page.goto(`${base}/#/`)
await page.getByText('Home Depot').first().waitFor()

if (errors.length) throw new Error(errors.join('\n'))
await browser.close()
console.log('e2e ok', merchant, date)
