import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { saveSource } from '../lib/db.ts'
import { t } from '../lib/i18n.ts'
import { formatAmountInput, parseAmountToCents } from '../lib/money.ts'
import type { IncomeSource, PayFrequency, Side } from '../lib/types.ts'
import { go } from '../router.ts'
import { BrandLockup } from '../brand.tsx'
import { Avatar, AvatarPicker } from '../avatar.tsx'

const FREQUENCIES: PayFrequency[] = ['semanal', 'quincenal', 'mensual', 'anual']

function frequencyLabel(frequency: PayFrequency): string {
  if (frequency === 'semanal') return t('fixed.weekly')
  if (frequency === 'quincenal') return t('fixed.biweekly')
  if (frequency === 'anual') return t('fixed.yearly')
  return t('fixed.monthly')
}

export function SourcesPage() {
  const finance = useFinance()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [frequency, setFrequency] = useState<PayFrequency | ''>('')
  const [side, setSide] = useState<Side>(finance.side)
  const [icon, setIcon] = useState('dollar')
  const [color, setColor] = useState('#2EB84B')
  const active = finance.sources.filter((source) => source.archived === 0)

  async function add() {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
      finance.notify(t('units.needName'))
      return
    }
    const cents = amount.trim() ? parseAmountToCents(amount) : null
    if (amount.trim() && cents == null) {
      finance.notify(t('form.amountError'))
      return
    }
    const source: IncomeSource = {
      id: crypto.randomUUID(),
      name: trimmed,
      amountCents: cents,
      frequency: frequency || null,
      side,
      archived: 0,
      sort: finance.sources.length,
      createdAt: Date.now(),
      icon,
      color,
    }
    await saveSource(source)
    setName('')
    setAmount('')
    finance.notify(t('source.saved'))
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <BrandLockup />
          <h1>{t('source.title')}</h1>
        </div>
      </header>
      <p className="muted">{t('source.intro')}</p>
      {active.length === 0 ? <p className="muted">{t('source.empty')}</p> : active.map((source) => (
        <div className="card" key={source.id}>
          <div className="row-between"><Avatar icon={source.icon || 'dollar'} color={source.color || '#2EB84B'} label={source.name} /><strong>{source.name}</strong></div>
          <AvatarPicker icon={source.icon || 'dollar'} color={source.color || '#2EB84B'} onChange={(next) => void saveSource({ ...source, ...next })} />
          <p className="muted">{source.side === 'negocio' ? t('side.business') : t('side.personal')}{source.amountCents ? ` · ${formatAmountInput(source.amountCents)}` : ''}{source.frequency ? ` · ${frequencyLabel(source.frequency)}` : ''}</p>
          <button className="btn" type="button" onClick={() => void saveSource({ ...source, archived: 1 }).then(() => finance.notify(t('source.removed')))}>{t('rules.delete')}</button>
        </div>
      ))}
      <h2>{t('source.add')}</h2>
      <div className="card">
        <AvatarPicker icon={icon} color={color} onChange={(next) => { setIcon(next.icon); setColor(next.color) }} />
        <input className="field" value={name} placeholder={t('source.name')} onChange={(event) => setName(event.target.value)} />
        <input className="field" inputMode="decimal" value={amount} placeholder={t('source.usual')} onChange={(event) => setAmount(event.target.value)} />
        <div className="split">
          <select className="field" value={side} onChange={(event) => setSide(event.target.value as Side)}>
            <option value="personal">{t('side.personal')}</option>
            <option value="negocio">{t('side.business')}</option>
          </select>
          <select className="field" value={frequency} onChange={(event) => setFrequency(event.target.value as PayFrequency | '')}>
            <option value="">{t('source.optional')}</option>
            {FREQUENCIES.map((item) => <option key={item} value={item}>{frequencyLabel(item)}</option>)}
          </select>
        </div>
        <button className="btn primary block" type="button" onClick={() => void add()}>{t('source.add')}</button>
      </div>
    </div>
  )
}
