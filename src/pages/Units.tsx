import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { sideLabel, t, unitLabel } from '../lib/i18n.ts'
import { saveUnit } from '../lib/db.ts'
import { UNIT_COLORS } from '../lib/seed.ts'
import type { Unit } from '../lib/types.ts'
import { BrandLockup } from '../brand.tsx'
import { go } from '../router.ts'

export function UnitsPage() {
  const finance = useFinance()
  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const businessUnits = finance.units.filter((unit) => unit.kind === 'negocio')
  const active = businessUnits.filter((unit) => unit.archived === 0)
  const archived = businessUnits.filter((unit) => unit.archived === 1)

  async function add() {
    const full = name.trim()
    const short = (shortName.trim() || full.split(' ')[0] || '').slice(0, 24)
    if (full.length < 2 || short.length < 2) {
      finance.notify(t('units.needName'))
      return
    }
    const unit: Unit = {
      id: `unit-${crypto.randomUUID()}`,
      name: full,
      shortName: short,
      kind: 'negocio',
      color: UNIT_COLORS[finance.units.length % UNIT_COLORS.length],
      archived: 0,
      named: 1,
      sort: finance.units.length,
    }
    await saveUnit(unit)
    setName('')
    setShortName('')
    finance.notify(t('units.added'))
  }

  async function archive(unit: Unit, value: 0 | 1) {
    if (value === 1 && active.length <= 1) {
      finance.notify(t('units.keepOne'))
      return
    }
    await saveUnit({ ...unit, archived: value })
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <BrandLockup />
          <h1>{t('units.title')}</h1>
        </div>
      </header>
      <p className="muted">{t('units.intro')}</p>
      {businessUnits.map((unit) => (
        <UnitEditor key={unit.id} unit={unit} onArchive={(value) => void archive(unit, value)} />
      ))}
      {archived.length > 0 ? <p className="muted">{t('units.archivedHint')}</p> : null}
      <h2>{t('units.new')}</h2>
      <div className="card">
        <input className="field" value={name} placeholder={t('units.namePh')} onChange={(event) => setName(event.target.value)} />
        <input className="field" value={shortName} placeholder={t('units.shortPh')} onChange={(event) => setShortName(event.target.value)} />
        <button className="btn primary block" type="button" onClick={() => void add()}>{t('units.add')}</button>
      </div>
    </div>
  )
}

function UnitEditor({ unit, onArchive }: { unit: Unit; onArchive: (value: 0 | 1) => void }) {
  const finance = useFinance()
  const shownName = unitLabel(unit, 'name')
  const shownShort = unitLabel(unit, 'shortName')
  const [name, setName] = useState(shownName)
  const [shortName, setShortName] = useState(shownShort)
  const dirty = name.trim() !== shownName || shortName.trim() !== shownShort
  return (
    <div className="card">
      <div className="row-between">
        <span className="chip"><i className="dot" style={{ background: unit.color }} />{sideLabel(unit.kind === 'negocio' ? 'negocio' : 'personal')}</span>
        {unit.archived === 1 ? <span className="muted">{t('units.archived')}</span> : null}
      </div>
      <input className="field" value={name} onChange={(event) => setName(event.target.value)} aria-label={t('units.name')} />
      <input className="field" value={shortName} onChange={(event) => setShortName(event.target.value)} aria-label={t('units.short')} />
      <div className="split">
        <button className="btn" type="button" disabled={!dirty} onClick={() => {
          const nextName = name.trim()
          const nextShort = shortName.trim()
          const stillDefault = nextName === unitLabel({ ...unit, named: 0 }, 'name') && nextShort === unitLabel({ ...unit, named: 0 }, 'shortName')
          void saveUnit({ ...unit, name: nextName, shortName: nextShort, named: stillDefault ? 0 : 1 }).then(() => finance.notify(t('units.updated')))
        }}>{t('common.save')}</button>
        <button className="btn" type="button" onClick={() => onArchive(unit.archived === 1 ? 0 : 1)}>{unit.archived === 1 ? t('units.reactivate') : t('units.archive')}</button>
      </div>
    </div>
  )
}
