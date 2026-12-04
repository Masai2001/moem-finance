import { ChevronLeft, ChevronRight } from 'lucide-react'
import { todayISO } from '../lib/dates.ts'
import { goToToday, resolvePeriod, shiftPeriod } from '../lib/period.ts'
import { cx } from '../lib/text.ts'
import type { PeriodMode, PeriodState, Side, Unit } from '../lib/types.ts'

const MODES: { id: PeriodMode; label: string }[] = [
  { id: 'dia', label: 'Día' },
  { id: 'semana', label: 'Semana' },
  { id: 'mes', label: 'Mes' },
  { id: 'rango', label: 'Rango' },
]

export function PeriodBar({ period, onChange }: { period: PeriodState; onChange: (period: PeriodState) => void }) {
  const today = todayISO()
  const range = resolvePeriod(period)
  const away = range.start > today || range.end < today
  const heading = period.mode === 'dia' && range.start === today ? 'Hoy' : period.mode === 'mes' ? range.title : range.label
  return (
    <div className="stack">
      <div className="chip-row" role="tablist" aria-label="Periodo">
        {MODES.map((mode) => (
          <button key={mode.id} type="button" data-testid={`period-${mode.id}`} className={cx('chip', period.mode === mode.id && 'on')} onClick={() => onChange({ ...period, mode: mode.id })}>
            {mode.label}
          </button>
        ))}
      </div>
      <div className="period-nav">
        <button className="icon-btn" type="button" aria-label="Periodo anterior" onClick={() => onChange(shiftPeriod(period, -1))}><ChevronLeft /></button>
        <div>
          <strong>{heading}</strong>
          <div className="muted">{range.detail}</div>
        </div>
        <button className="icon-btn" type="button" aria-label="Periodo siguiente" onClick={() => onChange(shiftPeriod(period, 1))}><ChevronRight /></button>
      </div>
      {away ? <button className="btn ghost" type="button" onClick={() => onChange(goToToday(period, today))}>Ir a hoy</button> : null}
      {period.mode === 'rango' ? (
        <div className="split">
          <label className="field-block">Desde
            <input className="field" type="date" value={period.from} onChange={(event) => onChange({ ...period, from: event.target.value })} />
          </label>
          <label className="field-block">Hasta
            <input className="field" type="date" value={period.to} onChange={(event) => onChange({ ...period, to: event.target.value })} />
          </label>
        </div>
      ) : null}
    </div>
  )
}

export function SideSwitch({ value, onChange }: { value: Side; onChange: (side: Side) => void }) {
  return (
    <div className="side-switch" role="tablist" aria-label="Lado">
      <button type="button" data-testid="side-personal" className={cx('personal', value === 'personal' && 'on')} aria-pressed={value === 'personal'} onClick={() => onChange('personal')}>Personal</button>
      <button type="button" data-testid="side-negocio" className={cx('negocio', value === 'negocio' && 'on')} aria-pressed={value === 'negocio'} onClick={() => onChange('negocio')}>Negocio</button>
    </div>
  )
}

export function UnitChips({ units, value, onChange }: { units: Unit[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className="wrap-row" aria-label="Unidad">
      <button type="button" className={cx('chip', value === 'todas' && 'on')} onClick={() => onChange('todas')}>Todas</button>
      {units.filter((unit) => unit.archived === 0).map((unit) => (
        <button key={unit.id} type="button" className={cx('chip', value === unit.id && 'on')} onClick={() => onChange(unit.id)}>
          <i className="dot" style={{ background: unit.color }} />
          {unit.shortName}
        </button>
      ))}
    </div>
  )
}
