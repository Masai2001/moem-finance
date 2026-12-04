import { ChevronLeft, ChevronRight } from 'lucide-react'
import { todayISO } from '../lib/dates.ts'
import { sideLabel, t, unitLabel } from '../lib/i18n.ts'
import { goToToday, resolvePeriod, shiftPeriod } from '../lib/period.ts'
import { cx } from '../lib/text.ts'
import type { PeriodMode, PeriodState, Side, Unit } from '../lib/types.ts'

const MODES: { id: PeriodMode; label: 'period.day' | 'period.week' | 'period.month' | 'period.quarter' | 'period.year' | 'period.range' }[] = [
  { id: 'dia', label: 'period.day' },
  { id: 'semana', label: 'period.week' },
  { id: 'mes', label: 'period.month' },
  { id: 'trimestre', label: 'period.quarter' },
  { id: 'ano', label: 'period.year' },
  { id: 'rango', label: 'period.range' },
]

export function PeriodBar({ period, onChange, modes }: { period: PeriodState; onChange: (period: PeriodState) => void; modes?: PeriodMode[] }) {
  const today = todayISO()
  const range = resolvePeriod(period)
  const away = range.start > today || range.end < today
  const heading = period.mode === 'dia' && range.start === today ? t('period.today') : period.mode === 'mes' ? range.title : range.label
  return (
    <div className="stack">
      <div className="chip-row" role="tablist" aria-label={t('period.label')}>
        {MODES.filter((mode) => !modes || modes.includes(mode.id)).map((mode) => (
          <button key={mode.id} type="button" data-testid={`period-${mode.id}`} className={cx('chip', period.mode === mode.id && 'on')} onClick={() => onChange({ ...period, mode: mode.id })}>
            {t(mode.label)}
          </button>
        ))}
      </div>
      <div className="period-nav">
        <button className="icon-btn" type="button" aria-label={t('period.prev')} onClick={() => onChange(shiftPeriod(period, -1))}><ChevronLeft /></button>
        <div>
          <strong>{heading}</strong>
          <div className="muted">{range.detail}</div>
        </div>
        <button className="icon-btn" type="button" aria-label={t('period.next')} onClick={() => onChange(shiftPeriod(period, 1))}><ChevronRight /></button>
      </div>
      {away ? <button className="btn ghost" type="button" onClick={() => onChange(goToToday(period, today))}>{t('period.goToday')}</button> : null}
      {period.mode === 'rango' ? (
        <div className="split">
          <label className="field-block">{t('period.from')}
            <input className="field" type="date" value={period.from} onChange={(event) => onChange({ ...period, from: event.target.value })} />
          </label>
          <label className="field-block">{t('period.to')}
            <input className="field" type="date" value={period.to} onChange={(event) => onChange({ ...period, to: event.target.value })} />
          </label>
        </div>
      ) : null}
    </div>
  )
}

export function SideSwitch({ value, onChange }: { value: Side; onChange: (side: Side) => void }) {
  return (
    <div className="side-switch" role="tablist" aria-label={t('side.label')}>
      <button type="button" data-testid="side-personal" className={cx('personal', value === 'personal' && 'on')} aria-pressed={value === 'personal'} onClick={() => onChange('personal')}>{sideLabel('personal')}</button>
      <button type="button" data-testid="side-negocio" className={cx('negocio', value === 'negocio' && 'on')} aria-pressed={value === 'negocio'} onClick={() => onChange('negocio')}>{sideLabel('negocio')}</button>
    </div>
  )
}

export function UnitChips({ units, value, onChange }: { units: Unit[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className="wrap-row" aria-label={t('rules.unit')}>
      <button type="button" className={cx('chip', value === 'todas' && 'on')} onClick={() => onChange('todas')}>{t('unit.all')}</button>
      {units.filter((unit) => unit.archived === 0).map((unit) => (
        <button key={unit.id} type="button" className={cx('chip', value === unit.id && 'on')} onClick={() => onChange(unit.id)}>
          <i className="dot" style={{ background: unit.color }} />
          {unitLabel(unit, 'shortName')}
        </button>
      ))}
    </div>
  )
}
