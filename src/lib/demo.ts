import { db } from './db.ts'
import { addDays, formatDay, monthKey, shiftMonth, startOfMonth, todayISO, usDate } from './dates.ts'
import { formatMoney } from './money.ts'
import { phraseKey } from './i18n.ts'
import { migrateRecord } from './migrate.ts'
import type { Side, TxType } from './types.ts'

function place(spec: DemoSpec): { side: Side; unitId: string | null; categoryId: string } {
  const migrated = migrateRecord({ unitId: spec.unitId, categoryId: spec.categoryId })
  let categoryId = migrated.categoryId
  if (spec.categoryId === 'publicidad' && /angi/i.test(spec.merchant)) categoryId = 'comisiones'
  if (spec.categoryId === 'reembolsos' && migrated.side === 'negocio') categoryId = 'otros-ingreso-negocio'
  return { side: migrated.side, unitId: migrated.unitId, categoryId }
}

interface DemoSpec {
  type: TxType
  amountCents: number
  merchant: string
  categoryId: string
  unitId: string
  date: string
  account: string
  notes: string
  photo: boolean
}

function rng(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function cents(random: () => number, min: number, max: number): number {
  return Math.round(min + (max - min) * random())
}

function blobOf(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('foto'))), 'image/jpeg', 0.7)
  })
}

async function makeProof(spec: DemoSpec): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = 360
  canvas.height = 520
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('foto')
  const transfer = spec.merchant.startsWith('Zelle') || (spec.account === 'Zelle' && spec.type === 'ingreso')
  if (transfer) {
    ctx.fillStyle = '#5b2d86'
    ctx.fillRect(0, 0, 360, 520)
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 22px sans-serif'
    ctx.fillText('Zelle', 28, 78)
    ctx.font = '700 42px sans-serif'
    ctx.fillText(formatMoney(spec.amountCents), 28, 150)
    ctx.font = '18px sans-serif'
    ctx.fillText(spec.type === 'ingreso' ? 'Received from' : 'You sent', 28, 210)
    ctx.font = '700 26px sans-serif'
    const name = spec.merchant.includes('·') ? spec.merchant.split('·')[1].trim() : spec.merchant
    ctx.fillText(name, 28, 252)
    ctx.font = '18px sans-serif'
    ctx.fillText(usDate(spec.date), 28, 310)
  } else {
    ctx.fillStyle = '#f7f4ee'
    ctx.fillRect(0, 0, 360, 520)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(24, 24, 312, 430)
    ctx.fillStyle = '#1c1915'
    ctx.font = '700 26px sans-serif'
    ctx.fillText(spec.merchant.slice(0, 22), 44, 78)
    ctx.font = '16px sans-serif'
    ctx.fillStyle = '#5c564c'
    ctx.fillText(usDate(spec.date), 44, 108)
    ctx.fillStyle = '#1c1915'
    ctx.fillText('Articulo', 44, 180)
    ctx.fillText(formatMoney(Math.max(100, Math.round(spec.amountCents * 0.72))), 210, 180)
    ctx.fillText('Impuesto', 44, 214)
    ctx.fillText(formatMoney(Math.max(50, spec.amountCents - Math.round(spec.amountCents * 0.72))), 210, 214)
    ctx.font = '700 22px sans-serif'
    ctx.fillText('TOTAL', 44, 300)
    ctx.fillText(formatMoney(spec.amountCents), 180, 300)
  }
  ctx.fillStyle = transfer ? 'rgba(255,255,255,.8)' : '#8a847a'
  ctx.font = '14px sans-serif'
  ctx.fillText('Datos de ejemplo', 28, 490)
  ctx.fillText(formatDay(spec.date), 210, 490)
  return blobOf(canvas)
}

function pastMonth(today: string, monthsAgo: number, random: () => number): DemoSpec[] {
  const start = startOfMonth(shiftMonth(startOfMonth(today), -monthsAgo))
  const endKey = monthKey(start)
  const day = (n: number) => {
    const iso = addDays(start, n - 1)
    return iso.slice(0, 7) === endKey ? iso : start
  }
  const factor = [1, 0.86, 1.12, 0.74, 1.2, 0.93][monthsAgo] ?? 1
  const scale = (min: number, max: number) => cents(random, Math.round(min * factor), Math.round(max * factor))
  const items: DemoSpec[] = [
    { type: 'gasto', amountCents: 165000, merchant: 'Renta', categoryId: 'vivienda', unitId: 'personal', date: day(1), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: scale(11000, 16000), merchant: 'FPL', categoryId: 'servicios', unitId: 'personal', date: day(6), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 18900, merchant: 'Progressive', categoryId: 'seguro', unitId: 'handyman', date: day(15), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: scale(4900, 8900), merchant: 'Angi', categoryId: 'publicidad', unitId: 'handyman', date: day(4), account: 'Citi', notes: '', photo: true },
    { type: 'gasto', amountCents: 3000, merchant: 'QuickBooks', categoryId: 'software', unitId: 'handyman', date: day(2), account: 'Citi', notes: '', photo: true },
    { type: 'gasto', amountCents: 999, merchant: 'CapCut', categoryId: 'software', unitId: 'tiktok', date: day(3), account: 'Varo', notes: '', photo: true },
    { type: 'gasto', amountCents: 1599, merchant: 'Netflix', categoryId: 'entretenimiento', unitId: 'personal', date: day(8), account: 'Citi', notes: '', photo: true },
    { type: 'ingreso', amountCents: scale(80000, 160000), merchant: 'Cliente TikTok', categoryId: 'trabajos', unitId: 'tiktok', date: day(12), account: 'Schwab', notes: '', photo: true },
    { type: 'gasto', amountCents: scale(18000, 42000), merchant: 'Creador', categoryId: 'creadores', unitId: 'tiktok', date: day(18), account: 'Zelle', notes: '', photo: true },
  ]
  for (let i = 0; i < 2; i += 1) {
    items.push({ type: 'gasto', amountCents: scale(2500, 14000), merchant: i === 1 ? "Lowe's" : 'Home Depot', categoryId: 'materiales', unitId: 'handyman', date: day(5 + i * 8), account: 'Citi', notes: '', photo: true })
  }
  for (let i = 0; i < 2; i += 1) {
    items.push({ type: 'gasto', amountCents: scale(3200, 5400), merchant: i % 2 ? 'Shell' : 'Wawa', categoryId: 'gasolina', unitId: 'handyman', date: day(3 + i * 9), account: 'Navy Federal', notes: '', photo: i !== 0 })
  }
  items.push({ type: 'gasto', amountCents: scale(4200, 9800), merchant: 'Publix', categoryId: 'supermercado', unitId: 'personal', date: day(9), account: 'Varo', notes: '', photo: true })
  for (let i = 0; i < 2; i += 1) {
    items.push({ type: 'ingreso', amountCents: scale(18000, 78000), merchant: 'Cliente handyman', categoryId: 'trabajos', unitId: 'handyman', date: day(6 + i * 10), account: 'Zelle', notes: '', photo: true })
  }
  items.push({ type: 'gasto', amountCents: scale(1200, 2800), merchant: 'Chipotle', categoryId: 'comida', unitId: 'personal', date: day(11), account: 'Citi', notes: '', photo: false })
  return items.filter((item) => item.date <= today)
}

export function buildDemo(today = todayISO()): DemoSpec[] {
  const day = (ago: number) => addDays(today, -ago)
  const featured: DemoSpec[] = [
    { type: 'gasto', amountCents: 8642, merchant: 'Home Depot', categoryId: 'materiales', unitId: 'handyman', date: day(0), account: 'Citi', notes: 'Cinta, silicón y tornillos', photo: true },
    { type: 'ingreso', amountCents: 35000, merchant: 'Zelle · Angela Ruiz', categoryId: 'trabajos', unitId: 'handyman', date: day(0), account: 'Zelle', notes: 'Cambio de grifo, cocina', photo: true },
    { type: 'gasto', amountCents: 4218, merchant: 'Wawa', categoryId: 'gasolina', unitId: 'handyman', date: day(0), account: 'Efectivo', notes: '', photo: false },
    { type: 'gasto', amountCents: 6320, merchant: 'Publix', categoryId: 'supermercado', unitId: 'personal', date: day(1), account: 'Varo', notes: '', photo: true },
    { type: 'ingreso', amountCents: 18000, merchant: 'Zelle · Mario Díaz', categoryId: 'trabajos', unitId: 'handyman', date: day(1), account: 'Zelle', notes: 'Instalar ventilador', photo: true },
    { type: 'gasto', amountCents: 3850, merchant: 'Shell', categoryId: 'gasolina', unitId: 'handyman', date: day(2), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 1480, merchant: 'Chipotle', categoryId: 'comida', unitId: 'personal', date: day(2), account: 'Citi', notes: '', photo: false },
    { type: 'gasto', amountCents: 3600, merchant: 'Shell', categoryId: 'gasolina-personal', unitId: 'personal', date: day(3), account: 'Varo', notes: 'Ida al supermercado', photo: false },
    { type: 'ingreso', amountCents: 8000, merchant: 'Zelle · familia', categoryId: 'transferencia', unitId: 'personal', date: day(6), account: 'Zelle', notes: '', photo: true },
    { type: 'ingreso', amountCents: 240000, merchant: 'Nómina', categoryId: 'salario', unitId: 'personal', date: day(15), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 7900, merchant: 'Angi', categoryId: 'publicidad', unitId: 'handyman', date: day(3), account: 'Citi', notes: 'Leads de la semana', photo: true },
    { type: 'gasto', amountCents: 999, merchant: 'CapCut', categoryId: 'software', unitId: 'tiktok', date: day(3), account: 'Varo', notes: '', photo: true },
    { type: 'gasto', amountCents: 12450, merchant: "Lowe's", categoryId: 'materiales', unitId: 'handyman', date: day(4), account: 'Citi', notes: 'Madera para deck', photo: true },
    { type: 'gasto', amountCents: 2210, merchant: 'Uber Eats', categoryId: 'comida', unitId: 'personal', date: day(4), account: 'Citi', notes: '', photo: false },
    { type: 'ingreso', amountCents: 64000, merchant: 'Zelle · Carla Soto', categoryId: 'trabajos', unitId: 'handyman', date: day(5), account: 'Zelle', notes: 'Deck, pago 1', photo: true },
    { type: 'gasto', amountCents: 4599, merchant: 'Harbor Freight', categoryId: 'herramientas', unitId: 'handyman', date: day(6), account: 'Citi', notes: '', photo: true },
    { type: 'gasto', amountCents: 645, merchant: 'Starbucks', categoryId: 'comida', unitId: 'personal', date: day(6), account: 'Efectivo', notes: '', photo: false },
    { type: 'gasto', amountCents: 25000, merchant: 'Zelle · Luna Vega', categoryId: 'creadores', unitId: 'tiktok', date: day(8), account: 'Zelle', notes: 'Paquete de 3 reels', photo: true },
    { type: 'ingreso', amountCents: 120000, merchant: 'Marca Sol', categoryId: 'trabajos', unitId: 'tiktok', date: day(8), account: 'Schwab', notes: 'Campaña de noviembre', photo: true },
    { type: 'gasto', amountCents: 5480, merchant: 'Walmart', categoryId: 'supermercado', unitId: 'personal', date: day(10), account: 'Varo', notes: '', photo: true },
    { type: 'gasto', amountCents: 4400, merchant: 'RaceTrac', categoryId: 'gasolina', unitId: 'handyman', date: day(12), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 13240, merchant: 'FPL', categoryId: 'servicios', unitId: 'personal', date: day(14), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 3000, merchant: 'QuickBooks', categoryId: 'software', unitId: 'handyman', date: day(15), account: 'Citi', notes: '', photo: true },
    { type: 'gasto', amountCents: 18900, merchant: 'Progressive', categoryId: 'seguro', unitId: 'handyman', date: day(18), account: 'Navy Federal', notes: 'Van del negocio', photo: true },
    { type: 'ingreso', amountCents: 42000, merchant: 'Cliente baño', categoryId: 'trabajos', unitId: 'handyman', date: day(20), account: 'Zelle', notes: 'Cambio de llaves', photo: true },
    { type: 'gasto', amountCents: 1650, merchant: 'Almuerzo en obra', categoryId: 'comida-trabajo', unitId: 'handyman', date: day(9), account: 'Efectivo', notes: '', photo: false },
    { type: 'gasto', amountCents: 165000, merchant: 'Renta', categoryId: 'vivienda', unitId: 'personal', date: startOfMonth(today), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 20000, merchant: 'Pago tarjeta Citi', categoryId: 'deudas', unitId: 'personal', date: day(11), account: 'Navy Federal', notes: '', photo: true },
    { type: 'gasto', amountCents: 4590, merchant: 'Old Navy', categoryId: 'ropa', unitId: 'personal', date: day(16), account: 'Citi', notes: '', photo: true },
    { type: 'gasto', amountCents: 2180, merchant: 'CVS', categoryId: 'salud', unitId: 'personal', date: day(13), account: 'Citi', notes: '', photo: true },
    { type: 'ingreso', amountCents: 2500, merchant: 'Reembolso Home Depot', categoryId: 'reembolsos', unitId: 'handyman', date: day(7), account: 'Citi', notes: 'Devolución de un accesorio', photo: true },
  ]
  const random = rng(20261128)
  const older = [1, 2, 3, 4, 5].flatMap((monthsAgo) => pastMonth(today, monthsAgo, random))
  return [...older, ...featured.filter((item) => item.date <= today)]
}

export async function loadDemo(): Promise<number> {
  const specs = buildDemo()
  const old = await db.transactions.filter((tx) => tx.demo === 1).toArray()
  await db.transaction('rw', db.transactions, db.photos, async () => {
    const ids = old.map((tx) => tx.id)
    if (ids.length) {
      await db.photos.where('txId').anyOf(ids).delete()
      await db.transactions.bulkDelete(ids)
    }
  })
  let index = 0
  for (const spec of specs) {
    const id = crypto.randomUUID()
    const createdAt = Date.parse(`${spec.date}T16:00:00Z`) + (specs.length - index)
    const photo = spec.photo ? await makeProof(spec) : null
    const placed = place(spec)
    await db.transaction('rw', db.transactions, db.photos, async () => {
      await db.transactions.add({
        id,
        type: spec.type,
        amountCents: spec.amountCents,
        merchant: spec.merchant,
        categoryId: placed.categoryId,
        side: placed.side,
        unitId: placed.unitId,
        date: spec.date,
        account: spec.account,
        notes: spec.notes,
        labelKey: phraseKey(spec.merchant) ?? undefined,
        notesKey: spec.notes ? phraseKey(spec.notes) ?? undefined : undefined,
        photoCount: photo ? 1 : 0,
        demo: 1,
        createdAt,
        updatedAt: createdAt,
      })
      if (photo) await db.photos.add({ id: crypto.randomUUID(), txId: id, blob: photo, createdAt })
    })
    index += 1
  }
  return specs.length
}
