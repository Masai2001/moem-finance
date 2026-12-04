import type { Side } from './types.ts'

export interface LegacyRecord {
  unitId?: string | null
  side?: string | null
  categoryId: string
}

export interface MigratedRecord {
  side: Side
  unitId: string | null
  categoryId: string
}

function sideOf(record: LegacyRecord): Side {
  if (record.side === 'personal' || record.side === 'negocio') return record.side
  if (!record.unitId || record.unitId === 'personal') return 'personal'
  return 'negocio'
}

export function remapCategory(categoryId: string, side: Side, unitId: string | null): string {
  if (categoryId === 'trabajos') {
    if (side === 'personal') return 'otros-ingreso-personal'
    return unitId === 'tiktok' ? 'pago-tiktok' : 'pago-cliente'
  }
  if (categoryId === 'creadores') return 'subcontratistas'
  if (categoryId === 'otros-ingresos') return side === 'negocio' ? 'otros-ingreso-negocio' : 'otros-ingreso-personal'
  if (categoryId === 'salario' && side === 'negocio') return 'otros-ingreso-negocio'
  if (categoryId === 'reembolsos' && side === 'negocio') return 'otros-ingreso-negocio'
  if (categoryId === 'gasolina' && side === 'personal') return 'gasolina-personal'
  if (categoryId === 'software' && side === 'personal') return 'suscripciones'
  return categoryId
}

export function migrateRecord(record: LegacyRecord): MigratedRecord {
  const side = sideOf(record)
  const unitId = side === 'personal' ? null : (record.unitId && record.unitId !== 'personal' ? record.unitId : 'handyman')
  return { side, unitId, categoryId: remapCategory(record.categoryId, side, unitId) }
}
