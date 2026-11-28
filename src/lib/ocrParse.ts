import { addDays } from './dates.ts'
import { prettifyName } from './text.ts'

export interface OcrResult {
  amountCents: number | null
  merchant: string | null
  date: string | null
  recipient: string | null
  channel: string | null
}

const CHANNELS: { re: RegExp; name: string }[] = [
  { re: /zelle/i, name: 'Zelle' },
  { re: /venmo/i, name: 'Venmo' },
  { re: /cash\s*app/i, name: 'Cash App' },
  { re: /paypal/i, name: 'PayPal' },
]

const KEYWORDS: { re: RegExp; rank: number }[] = [
  { re: /\b(grand total|amount due|total due|total a pagar|balance due)\b/i, rank: 120 },
  { re: /\btotal\b/i, rank: 100 },
  { re: /\b(you sent|you paid|enviaste|pagaste|money sent)\b/i, rank: 90 },
  { re: /\b(received from|recibido de|payment from)\b/i, rank: 85 },
  { re: /\b(sent|paid|enviado|pagado|payment|cargo)\b/i, rank: 70 },
  { re: /\b(monto|importe|amount|debito|débito|retiro)\b/i, rank: 60 },
]

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, ene: 1, enero: 1,
  feb: 2, february: 2, febrero: 2,
  mar: 3, march: 3, marzo: 3,
  apr: 4, april: 4, abr: 4, abril: 4,
  may: 5, mayo: 5,
  jun: 6, june: 6, junio: 6,
  jul: 7, july: 7, julio: 7,
  aug: 8, august: 8, ago: 8, agosto: 8,
  sep: 9, sept: 9, september: 9, set: 9, septiembre: 9, setiembre: 9,
  oct: 10, october: 10, octubre: 10,
  nov: 11, november: 11, noviembre: 11,
  dec: 12, december: 12, dic: 12, diciembre: 12,
}

function toIso(year: number, month: number, day: number): string | null {
  let y = year
  if (y < 100) y += y >= 70 ? 1900 : 2000
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const dt = new Date(Date.UTC(y, month - 1, day))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) return null
  return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function plausible(iso: string, today: string): boolean {
  return iso <= addDays(today, 1) && iso >= addDays(today, -3650)
}

function parseNumeric(a: number, b: number, year: number): string | null {
  let month = a
  let day = b
  if (a > 12 && b <= 12) {
    day = a
    month = b
  }
  return toIso(year, month, day)
}

function findDate(text: string, today: string): string | null {
  const candidates: string[] = []
  const push = (iso: string | null) => {
    if (iso && plausible(iso, today)) candidates.push(iso)
  }
  for (const match of text.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) {
    push(toIso(Number(match[1]), Number(match[2]), Number(match[3])))
  }
  for (const match of text.matchAll(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/g)) {
    push(parseNumeric(Number(match[1]), Number(match[2]), Number(match[3])))
  }
  const en = /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/gi
  for (const match of text.matchAll(en)) {
    const month = MONTHS[match[1].toLowerCase().replace('.', '')]
    if (month) push(toIso(Number(match[3]), month, Number(match[2])))
  }
  const esLong = /\b(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\s+de\s+(\d{4})\b/gi
  for (const match of text.matchAll(esLong)) {
    const month = MONTHS[match[2].toLowerCase()]
    if (month) push(toIso(Number(match[3]), month, Number(match[1])))
  }
  const esShort = /\b(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\.?\s+(\d{4})\b/gi
  for (const match of text.matchAll(esShort)) {
    const month = MONTHS[match[2].toLowerCase()]
    if (month) push(toIso(Number(match[3]), month, Number(match[1])))
  }
  return candidates[0] ?? null
}

function lineAmounts(line: string): number[] {
  const out: number[] = []
  const dollar = /(?:usd\s*)?\$\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{2})?/gi
  for (const match of line.matchAll(dollar)) {
    const whole = match[1].replace(/,/g, '')
    const cents = Math.round(Number(`${whole}${match[2] ?? ''}`) * 100)
    if (cents > 0 && cents < 100_000_000) out.push(cents)
  }
  if (out.length) return out
  const bare = /(?<![\d.])(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?![\d])/g
  for (const match of line.matchAll(bare)) {
    const cents = Math.round(Number(`${match[1].replace(/,/g, '')}.${match[2]}`) * 100)
    if (cents > 0 && cents < 100_000_000) out.push(cents)
  }
  return out
}

function isBalanceLine(line: string): boolean {
  return /\b(available balance|balance|saldo|disponible|credit limit|limite)\b/i.test(line) && !/\btotal\b/i.test(line)
}

function lastAmount(lines: string[]): number | null {
  let found: number | null = null
  for (const line of lines) {
    if (isBalanceLine(line)) continue
    const amounts = lineAmounts(line)
    if (amounts.length) found = amounts[amounts.length - 1]
  }
  return found
}

function findAmount(lines: string[]): number | null {
  let best: { rank: number; index: number; cents: number } | null = null
  for (let i = 0; i < lines.length; i += 1) {
    if (isBalanceLine(lines[i])) continue
    let rank = 0
    for (const keyword of KEYWORDS) {
      if (keyword.re.test(lines[i])) rank = Math.max(rank, keyword.rank)
    }
    if (!rank) continue
    const cents = lastAmount(lines.slice(Math.max(0, i - 1), i + 3))
    if (cents == null) continue
    if (!best || rank > best.rank || (rank === best.rank && i >= best.index)) {
      best = { rank, index: i, cents }
    }
  }
  if (best) return best.cents
  const loose = lastAmount(lines)
  return lines.length <= 12 ? loose : null
}

function cleanName(value: string): string {
  let text = value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]/g, ' ').replace(/\s+/g, ' ').trim()
  text = text.replace(/\b(on|for|via|from|to|pending|completed|today|yesterday|hoy|ayer)\b.*$/i, '').trim()
  const pretty = prettifyName(text)
  return pretty.slice(0, 40)
}

function looksLikeName(value: string): boolean {
  if (value.length < 2 || value.length > 42) return false
  if (/\d/.test(value)) return false
  if (/^(total|date|fecha|sent|paid|zelle|venmo|paypal|pending|completed|today|hoy|subtotal|tax)$/i.test(value)) return false
  return /[A-Za-zÁÉÍÓÚÜÑ]/.test(value)
}

function findRecipient(lines: string[]): string | null {
  const joined = lines.join('\n')
  const inline = joined.match(/(?:you sent|you paid|sent|paid|enviaste|pagaste)\s+\$?\s*[\d.,]+\s+(?:to|a)\s+([A-Za-zÁÉÍÓÚÜÑ][A-Za-zÁÉÍÓÚÜÑ .'-]{1,40})/i)
  if (inline) {
    const name = cleanName(inline[1])
    if (looksLikeName(name)) return name
  }
  const received = joined.match(/(?:received from|payment from|recibido de|de parte de)\s+([A-Za-zÁÉÍÓÚÜÑ][A-Za-zÁÉÍÓÚÜÑ .'-]{1,40})/i)
  if (received) {
    const name = cleanName(received[1])
    if (looksLikeName(name)) return name
  }
  for (let i = 0; i < lines.length; i += 1) {
    if (/^(to|para|from|de|recipient|beneficiario|received from|payment from|recibido de)$/i.test(lines[i])) {
      const next = lines[i + 1]
      if (next && looksLikeName(next)) return cleanName(next)
    }
  }
  return null
}

function isJunk(line: string): boolean {
  const text = line.trim()
  if (text.length < 2) return true
  if (/^(receipt|invoice|factura|ticket|thank you|gracias|customer copy|sale|visa|mastercard|debit|credit|approved|auth|cashier|subtotal|tax|change|cash|tel|phone|www\.|https?:)/i.test(text)) return true
  if (/^\$?\d+([.,]\d{2})?$/.test(text)) return true
  if (/\d{3}[-.\s]\d{3}/.test(text)) return true
  if (/\b(st|street|ave|avenue|rd|road|blvd|dr|drive|ln)\b/i.test(text) && /\d/.test(text)) return true
  const digits = text.match(/\d/g)?.length ?? 0
  if (digits > text.length / 2) return true
  if (CHANNELS.some((channel) => channel.re.test(text) && text.length < 20)) return true
  return false
}

function findStore(lines: string[]): string | null {
  for (const line of lines.slice(0, 8)) {
    if (isJunk(line)) continue
    if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(line)) continue
    const pretty = prettifyName(line).slice(0, 60)
    if (pretty.length >= 2) return pretty
  }
  return null
}

export function parseReceiptText(text: string, today = '2026-11-28'): OcrResult {
  const lines = text
    .split(/\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  const channel = CHANNELS.find((item) => item.re.test(text))?.name ?? null
  const recipient = findRecipient(lines)
  let merchant: string | null = null
  if (channel && recipient) merchant = `${channel} · ${recipient}`
  else merchant = findStore(lines) ?? (channel ? channel : null)
  return {
    amountCents: findAmount(lines),
    merchant,
    date: findDate(text, today),
    recipient,
    channel,
  }
}
