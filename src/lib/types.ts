export type TxType = 'gasto' | 'ingreso'
export type Side = 'personal' | 'negocio'
export type UnitKind = 'personal' | 'negocio'
export type CategoryScope = 'personal' | 'negocio' | 'ambos'
export type RuleSource = 'sistema' | 'usuario' | 'aprendida'
export type ThemeMode = 'system' | 'light' | 'dark'
export type PeriodMode = 'dia' | 'semana' | 'mes' | 'trimestre' | 'ano' | 'rango'
export type PayFrequency = 'semanal' | 'quincenal' | 'mensual' | 'anual'

export interface Unit {
  id: string
  name: string
  shortName: string
  kind: UnitKind
  color: string
  archived: 0 | 1
  sort: number
  named?: 0 | 1
}

export interface Category {
  id: string
  name: string
  type: TxType
  scope: CategoryScope
  archived: 0 | 1
  sort: number
  icon?: string
  color?: string
}

export interface Rule {
  id: string
  pattern: string
  categoryId: string
  unitId: string | null
  side?: Side
  type: TxType | 'ambos'
  source: RuleSource
}

export interface Transaction {
  id: string
  type: TxType
  amountCents: number
  merchant: string
  categoryId: string
  side: Side
  unitId: string | null
  date: string
  account: string
  notes: string
  photoCount: number
  demo: 0 | 1
  sourceId?: string | null
  fixedId?: string | null
  icon?: string | null
  color?: string | null
  labelKey?: string
  notesKey?: string
  createdAt: number
  updatedAt: number
}

export interface PhotoRecord {
  id: string
  txId: string
  blob: Blob
  createdAt: number
}

export interface Budget {
  id: string
  categoryId: string
  month: string
  amountCents: number
}

export interface IncomeSource {
  id: string
  name: string
  amountCents: number | null
  frequency: PayFrequency | null
  side: Side
  archived: 0 | 1
  sort: number
  createdAt: number
  icon?: string
  color?: string
}

export interface FixedExpense {
  id: string
  name: string
  amountCents: number
  categoryId: string
  side: Side
  unitId: string | null
  frequency: PayFrequency
  dueDay: number
  dueMonth: number | null
  anchor: string | null
  archived: 0 | 1
  sort: number
  createdAt: number
  icon?: string
  color?: string
}

export interface Account {
  name: string
  lastUsed: number
}

export interface Setting {
  key: string
  value: string
}

export interface ChangeLogEntry {
  seq?: number
  at: number
  entity: string
  op: 'put' | 'delete' | 'replace'
  id: string
}

export interface TxInput {
  type: TxType
  amountCents: number
  merchant: string
  categoryId: string
  side: Side
  unitId: string | null
  date: string
  account: string
  notes: string
  sourceId?: string | null
  fixedId?: string | null
  icon?: string | null
  color?: string | null
}

export interface PeriodState {
  mode: PeriodMode
  anchor: string
  from: string
  to: string
}

export const MAX_PHOTOS = 8
export const TZ = 'America/New_York'
