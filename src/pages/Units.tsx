import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { saveUnit } from '../lib/db.ts'
import { UNIT_COLORS } from '../lib/seed.ts'
import type { Unit, UnitKind } from '../lib/types.ts'
import { go } from '../router.ts'

export function UnitsPage() {
  const finance = useFinance()
  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [kind, setKind] = useState<UnitKind>('negocio')
  const active = finance.units.filter((unit) => unit.archived === 0)
  const archived = finance.units.filter((unit) => unit.archived === 1)

  async function add() {
    const full = name.trim()
    const short = (shortName.trim() || full.split(' ')[0] || '').slice(0, 24)
    if (full.length < 2 || short.length < 2) {
      finance.notify('Escribe el nombre y uno corto.')
      return
    }
    const unit: Unit = {
      id: `unit-${crypto.randomUUID()}`,
      name: full,
      shortName: short,
      kind,
      color: UNIT_COLORS[finance.units.length % UNIT_COLORS.length],
      archived: 0,
      sort: finance.units.length,
    }
    await saveUnit(unit)
    setName('')
    setShortName('')
    finance.notify('Unidad agregada')
  }

  async function archive(unit: Unit, value: 0 | 1) {
    if (value === 1 && active.length <= 1) {
      finance.notify('Deja al menos una unidad activa.')
      return
    }
    await saveUnit({ ...unit, archived: value })
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label="Volver" onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">Negocios</p>
          <h1>Unidades</h1>
        </div>
      </header>
      <p className="muted">Personal, Handyman y TikTok Agency. Puedes renombrar o agregar otra.</p>
      {finance.units.map((unit) => (
        <UnitEditor key={unit.id} unit={unit} onArchive={(value) => void archive(unit, value)} />
      ))}
      {archived.length > 0 ? <p className="muted">Las archivadas siguen en el historial.</p> : null}
      <h2>Nueva unidad</h2>
      <div className="card">
        <input className="field" value={name} placeholder="Nombre" onChange={(event) => setName(event.target.value)} />
        <input className="field" value={shortName} placeholder="Nombre corto" onChange={(event) => setShortName(event.target.value)} />
        <select className="field" value={kind} onChange={(event) => setKind(event.target.value as UnitKind)}>
          <option value="negocio">Negocio</option>
          <option value="personal">Personal</option>
        </select>
        <button className="btn primary block" type="button" onClick={() => void add()}>Agregar</button>
      </div>
    </div>
  )
}

function UnitEditor({ unit, onArchive }: { unit: Unit; onArchive: (value: 0 | 1) => void }) {
  const finance = useFinance()
  const [name, setName] = useState(unit.name)
  const [shortName, setShortName] = useState(unit.shortName)
  const dirty = name.trim() !== unit.name || shortName.trim() !== unit.shortName
  return (
    <div className="card">
      <div className="row-between">
        <span className="chip"><i className="dot" style={{ background: unit.color }} />{unit.kind === 'negocio' ? 'Negocio' : 'Personal'}</span>
        {unit.archived === 1 ? <span className="muted">Archivada</span> : null}
      </div>
      <input className="field" value={name} onChange={(event) => setName(event.target.value)} aria-label="Nombre" />
      <input className="field" value={shortName} onChange={(event) => setShortName(event.target.value)} aria-label="Nombre corto" />
      <div className="split">
        <button className="btn" type="button" disabled={!dirty} onClick={() => { void saveUnit({ ...unit, name: name.trim(), shortName: shortName.trim() }).then(() => finance.notify('Nombre actualizado')) }}>Guardar</button>
        <button className="btn" type="button" onClick={() => onArchive(unit.archived === 1 ? 0 : 1)}>{unit.archived === 1 ? 'Reactivar' : 'Archivar'}</button>
      </div>
    </div>
  )
}
