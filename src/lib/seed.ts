import { defaultAvatar } from './glyphs.ts'
import type { Account, Category, Rule, Side, Unit } from './types.ts'

export const SEED_UNITS: Unit[] = [
  { id: 'handyman', name: 'Handyman (Moem Fix Pro / Angi)', shortName: 'Handyman', kind: 'negocio', color: '#c46b2c', archived: 0, sort: 0 },
  { id: 'tiktok', name: 'TikTok Agency', shortName: 'TikTok', kind: 'negocio', color: '#7c5cbf', archived: 0, sort: 1 },
]

const RAW_CATEGORIES: Category[] = [
  { id: 'comida', name: 'Comida', type: 'gasto', scope: 'personal', archived: 0, sort: 0 },
  { id: 'supermercado', name: 'Supermercado', type: 'gasto', scope: 'personal', archived: 0, sort: 1 },
  { id: 'vivienda', name: 'Renta/Vivienda', type: 'gasto', scope: 'personal', archived: 0, sort: 2 },
  { id: 'servicios', name: 'Servicios', type: 'gasto', scope: 'personal', archived: 0, sort: 3 },
  { id: 'gasolina-personal', name: 'Gasolina personal', type: 'gasto', scope: 'personal', archived: 0, sort: 4 },
  { id: 'transporte', name: 'Transporte', type: 'gasto', scope: 'personal', archived: 0, sort: 5 },
  { id: 'salud', name: 'Salud', type: 'gasto', scope: 'personal', archived: 0, sort: 6 },
  { id: 'entretenimiento', name: 'Entretenimiento', type: 'gasto', scope: 'personal', archived: 0, sort: 7 },
  { id: 'ropa', name: 'Ropa', type: 'gasto', scope: 'personal', archived: 0, sort: 8 },
  { id: 'suscripciones', name: 'Suscripciones', type: 'gasto', scope: 'personal', archived: 0, sort: 9 },
  { id: 'deudas', name: 'Deudas/Tarjetas', type: 'gasto', scope: 'personal', archived: 0, sort: 10 },
  { id: 'otros-personal', name: 'Otros', type: 'gasto', scope: 'personal', archived: 0, sort: 11 },
  { id: 'salario', name: 'Salario/Payroll', type: 'ingreso', scope: 'personal', archived: 0, sort: 0 },
  { id: 'transferencia', name: 'Transferencia recibida', type: 'ingreso', scope: 'personal', archived: 0, sort: 1 },
  { id: 'reembolsos', name: 'Reembolso', type: 'ingreso', scope: 'personal', archived: 0, sort: 2 },
  { id: 'otros-ingreso-personal', name: 'Otros', type: 'ingreso', scope: 'personal', archived: 0, sort: 3 },
  { id: 'materiales', name: 'Materiales', type: 'gasto', scope: 'negocio', archived: 0, sort: 0 },
  { id: 'herramientas', name: 'Herramientas', type: 'gasto', scope: 'negocio', archived: 0, sort: 1 },
  { id: 'gasolina', name: 'Gasolina/Millaje', type: 'gasto', scope: 'negocio', archived: 0, sort: 2 },
  { id: 'seguro', name: 'Seguro', type: 'gasto', scope: 'negocio', archived: 0, sort: 3 },
  { id: 'publicidad', name: 'Publicidad/Marketing', type: 'gasto', scope: 'negocio', archived: 0, sort: 4 },
  { id: 'software', name: 'Software/Apps', type: 'gasto', scope: 'negocio', archived: 0, sort: 5 },
  { id: 'comisiones', name: 'Comisiones de plataforma (Angi)', type: 'gasto', scope: 'negocio', archived: 0, sort: 6 },
  { id: 'subcontratistas', name: 'Subcontratistas', type: 'gasto', scope: 'negocio', archived: 0, sort: 7 },
  { id: 'comida-trabajo', name: 'Comidas de negocio', type: 'gasto', scope: 'negocio', archived: 0, sort: 8 },
  { id: 'licencias', name: 'Licencias y permisos', type: 'gasto', scope: 'negocio', archived: 0, sort: 9 },
  { id: 'otros-negocio', name: 'Otros', type: 'gasto', scope: 'negocio', archived: 0, sort: 10 },
  { id: 'pago-cliente', name: 'Pago de cliente', type: 'ingreso', scope: 'negocio', archived: 0, sort: 0 },
  { id: 'pago-angi', name: 'Pago Angi', type: 'ingreso', scope: 'negocio', archived: 0, sort: 1 },
  { id: 'pago-tiktok', name: 'Pago agencia TikTok', type: 'ingreso', scope: 'negocio', archived: 0, sort: 2 },
  { id: 'otros-ingreso-negocio', name: 'Otros', type: 'ingreso', scope: 'negocio', archived: 0, sort: 3 },
]

export const SEED_CATEGORIES: Category[] = RAW_CATEGORIES.map((category) => ({ ...category, ...defaultAvatar(category.id) }))

const RULES: [string, string, string, string | null, Rule['type']][] = [
  ['sys-home-depot', 'home depot', 'materiales', 'handyman', 'gasto'],
  ['sys-lowes', "Lowe's", 'materiales', 'handyman', 'gasto'],
  ['sys-harbor', 'harbor freight', 'herramientas', 'handyman', 'gasto'],
  ['sys-ace', 'ace hardware', 'materiales', 'handyman', 'gasto'],
  ['sys-menards', 'menards', 'materiales', 'handyman', 'gasto'],
  ['sys-floor', 'floor and decor', 'materiales', 'handyman', 'gasto'],
  ['sys-shell', 'shell', 'gasolina', 'handyman', 'gasto'],
  ['sys-wawa', 'wawa', 'gasolina', 'handyman', 'gasto'],
  ['sys-racetrac', 'racetrac', 'gasolina', 'handyman', 'gasto'],
  ['sys-racetrap', 'racetrap', 'gasolina', 'handyman', 'gasto'],
  ['sys-sunoco', 'sunoco', 'gasolina', 'handyman', 'gasto'],
  ['sys-exxon', 'exxon', 'gasolina', 'handyman', 'gasto'],
  ['sys-mobil', 'mobil', 'gasolina', 'handyman', 'gasto'],
  ['sys-chevron', 'chevron', 'gasolina', 'handyman', 'gasto'],
  ['sys-circlek', 'circle k', 'gasolina', 'handyman', 'gasto'],
  ['sys-711', '7-Eleven', 'gasolina', 'handyman', 'gasto'],
  ['sys-speedway', 'speedway', 'gasolina', 'handyman', 'gasto'],
  ['sys-marathon', 'marathon', 'gasolina', 'handyman', 'gasto'],
  ['sys-valero', 'valero', 'gasolina', 'handyman', 'gasto'],
  ['sys-citgo', 'citgo', 'gasolina', 'handyman', 'gasto'],
  ['sys-bp', 'bp', 'gasolina', 'handyman', 'gasto'],
  ['sys-sheetz', 'sheetz', 'gasolina', 'handyman', 'gasto'],
  ['sys-publix', 'publix', 'supermercado', 'personal', 'gasto'],
  ['sys-walmart', 'walmart', 'supermercado', 'personal', 'gasto'],
  ['sys-aldi', 'aldi', 'supermercado', 'personal', 'gasto'],
  ['sys-costco', 'costco', 'supermercado', 'personal', 'gasto'],
  ['sys-sams', 'sams club', 'supermercado', 'personal', 'gasto'],
  ['sys-trader', 'trader joe', 'supermercado', 'personal', 'gasto'],
  ['sys-whole', 'whole foods', 'supermercado', 'personal', 'gasto'],
  ['sys-kroger', 'kroger', 'supermercado', 'personal', 'gasto'],
  ['sys-lidl', 'lidl', 'supermercado', 'personal', 'gasto'],
  ['sys-target', 'target', 'supermercado', 'personal', 'gasto'],
  ['sys-starbucks', 'starbucks', 'comida', 'personal', 'gasto'],
  ['sys-mcdonald', 'mcdonald', 'comida', 'personal', 'gasto'],
  ['sys-chipotle', 'chipotle', 'comida', 'personal', 'gasto'],
  ['sys-chick', 'chick fil', 'comida', 'personal', 'gasto'],
  ['sys-taco', 'taco bell', 'comida', 'personal', 'gasto'],
  ['sys-wendy', 'wendy', 'comida', 'personal', 'gasto'],
  ['sys-burger', 'burger king', 'comida', 'personal', 'gasto'],
  ['sys-dunkin', 'dunkin', 'comida', 'personal', 'gasto'],
  ['sys-ubereats', 'uber eats', 'comida', 'personal', 'gasto'],
  ['sys-doordash', 'doordash', 'comida', 'personal', 'gasto'],
  ['sys-grubhub', 'grubhub', 'comida', 'personal', 'gasto'],
  ['sys-uber', 'uber', 'transporte', 'personal', 'gasto'],
  ['sys-lyft', 'lyft', 'transporte', 'personal', 'gasto'],
  ['sys-sunpass', 'sunpass', 'transporte', 'personal', 'gasto'],
  ['sys-fpl', 'fpl', 'servicios', 'personal', 'gasto'],
  ['sys-duke', 'duke energy', 'servicios', 'personal', 'gasto'],
  ['sys-comcast', 'comcast', 'servicios', 'personal', 'gasto'],
  ['sys-xfinity', 'xfinity', 'servicios', 'personal', 'gasto'],
  ['sys-verizon', 'verizon', 'servicios', 'personal', 'gasto'],
  ['sys-tmobile', 'T-Mobile', 'servicios', 'personal', 'gasto'],
  ['sys-att', 'AT&T', 'servicios', 'personal', 'gasto'],
  ['sys-cvs', 'cvs', 'salud', 'personal', 'gasto'],
  ['sys-walgreens', 'walgreens', 'salud', 'personal', 'gasto'],
  ['sys-blue', 'florida blue', 'salud', 'personal', 'gasto'],
  ['sys-netflix', 'netflix', 'entretenimiento', 'personal', 'gasto'],
  ['sys-spotify', 'spotify', 'entretenimiento', 'personal', 'gasto'],
  ['sys-youtube', 'youtube', 'entretenimiento', 'personal', 'gasto'],
  ['sys-disney', 'disney', 'entretenimiento', 'personal', 'gasto'],
  ['sys-hulu', 'hulu', 'entretenimiento', 'personal', 'gasto'],
  ['sys-geico', 'geico', 'seguro', 'handyman', 'gasto'],
  ['sys-progressive', 'progressive', 'seguro', 'handyman', 'gasto'],
  ['sys-statefarm', 'state farm', 'seguro', 'handyman', 'gasto'],
  ['sys-allstate', 'allstate', 'seguro', 'handyman', 'gasto'],
  ['sys-angi', 'angi', 'comisiones', 'handyman', 'gasto'],
  ['sys-homeadvisor', 'homeadvisor', 'publicidad', 'handyman', 'gasto'],
  ['sys-thumbtack', 'thumbtack', 'publicidad', 'handyman', 'gasto'],
  ['sys-gads', 'google ads', 'publicidad', 'handyman', 'gasto'],
  ['sys-meta', 'meta ads', 'publicidad', 'handyman', 'gasto'],
  ['sys-fbads', 'facebook ads', 'publicidad', 'handyman', 'gasto'],
  ['sys-tiktok', 'tiktok', 'publicidad', 'tiktok', 'gasto'],
  ['sys-capcut', 'capcut', 'software', 'tiktok', 'gasto'],
  ['sys-canva', 'canva', 'software', 'tiktok', 'gasto'],
  ['sys-adobe', 'adobe', 'software', 'tiktok', 'gasto'],
  ['sys-epidemic', 'epidemic', 'software', 'tiktok', 'gasto'],
  ['sys-qbo', 'quickbooks', 'software', 'handyman', 'gasto'],
  ['sys-jobber', 'jobber', 'software', 'handyman', 'gasto'],
  ['sys-housecall', 'housecall', 'software', 'handyman', 'gasto'],
  ['sys-openai', 'openai', 'software', 'tiktok', 'gasto'],
  ['sys-chatgpt', 'chatgpt', 'software', 'tiktok', 'gasto'],
  ['sys-payroll', 'payroll', 'salario', 'personal', 'ingreso'],
  ['sys-nomina', 'nomina', 'salario', 'personal', 'ingreso'],
  ['sys-salary', 'salary', 'salario', 'personal', 'ingreso'],
  ['sys-salario', 'salario', 'salario', 'personal', 'ingreso'],
  ['sys-deposit', 'direct deposit', 'salario', 'personal', 'ingreso'],
  ['sys-refund', 'refund', 'reembolsos', null, 'ingreso'],
  ['sys-reembolso', 'reembolso', 'reembolsos', null, 'ingreso'],
]

function ruleSide(unitId: string | null, categoryId: string): Side {
  if (unitId && unitId !== 'personal') return 'negocio'
  if (categoryId === 'materiales' || categoryId === 'gasolina' || categoryId === 'comisiones') return 'negocio'
  return 'personal'
}

export const SEED_RULES: Rule[] = RULES.map(([id, pattern, categoryId, unitId, type]) => {
  const side = ruleSide(unitId, categoryId)
  return {
    id,
    pattern,
    categoryId,
    unitId: side === 'personal' ? null : unitId,
    side,
    type,
    source: 'sistema' as const,
  }
})

export const RETIRED_CATEGORY_IDS = ['creadores', 'trabajos', 'otros-ingresos']

export const SEED_ACCOUNTS: Account[] = ['Citi', 'Navy Federal', 'Varo', 'Schwab', 'Efectivo', 'Zelle'].map((name) => ({
  name,
  lastUsed: 0,
}))

export const UNIT_COLORS = ['#1f7a5c', '#c46b2c', '#7c5cbf', '#2f6f8f', '#a34b6b', '#3f7d4e', '#8d3d32', '#b0893e']
