import { useMemo, useState } from 'react'
import { useFinance } from '../finance.tsx'
import { createTransaction, saveFixedExpense } from '../lib/db.ts'
import { monthKey, todayISO } from '../lib/dates.ts'
import { categoryLabel, sideLabel, t } from '../lib/i18n.ts'
import { formatAmountInput, parseAmountToCents } from '../lib/money.ts'
import { dueDatesInMonth, linkPayments } from '../lib/recurrence.ts'
import type { FixedExpense, PayFrequency, Side } from '../lib/types.ts'
import { go } from '../router.ts'
import { BrandLockup } from '../brand.tsx'
import { Avatar, AvatarPicker } from '../avatar.tsx'
import { categoryAvatar } from '../lib/avatar.ts'

const FREQUENCIES: PayFrequency[] = ['semanal', 'quincenal', 'mensual', 'anual']

function frequencyLabel(frequency: PayFrequency): string {
  if (frequency === 'semanal') return t('fixed.weekly')
  if (frequency === 'quincenal') return t('fixed.biweekly')
  if (frequency === 'anual') return t('fixed.yearly')
  return t('fixed.monthly')
}

export function FixedPage() {
  const finance = useFinance()
  const month = monthKey(todayISO())
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('vivienda')
  const [side, setSide] = useState<Side>(finance.side)
  const [frequency, setFrequency] = useState<PayFrequency>('mensual')
  const [dueDay, setDueDay] = useState('1')
  const initialLook = categoryAvatar(undefined, 'vivienda')
  const [icon, setIcon] = useState(initialLook.icon)
  const [color, setColor] = useState(initialLook.color)
  const [amounts, setAmounts] = useState<Record<string, string>>({})
  const active = finance.fixedExpenses.filter((item) => item.archived === 0)
  const rows = useMemo(() => active.flatMap((item) => {
    const dues = dueDatesInMonth(item, month)
    const txs = finance.transactions.filter((tx) => tx.fixedId === item.id).map((tx) => ({ id: tx.id, date: tx.date }))
    return linkPayments(dues, txs).map((link) => ({ item, ...link }))
  }), [active, finance.transactions, month])

  async function add() {
    const trimmed = name.trim()
    const cents = parseAmountToCents(amount)
    if (trimmed.length < 2 || cents == null) {
      finance.notify(t('form.amountError'))
      return
    }
    const item: FixedExpense = {
      id: crypto.randomUUID(),
      name: trimmed,
      amountCents: cents,
      categoryId,
      side,
      unitId: side === 'negocio' ? finance.lastUnitId : null,
      frequency,
      dueDay: frequency === 'semanal' ? Math.min(7, Math.max(1, Number(dueDay) || 1)) : Math.min(31, Math.max(1, Number(dueDay) || 1)),
      dueMonth: frequency === 'anual' ? Number(todayISO().slice(5, 7)) : null,
      anchor: frequency === 'quincenal' ? todayISO() : null,
      archived: 0,
      sort: finance.fixedExpenses.length,
      createdAt: Date.now(),
      icon,
      color,
    }
    await saveFixedExpense(item)
    setName('')
    setAmount('')
    finance.notify(t('fixed.saved'))
  }

  async function pay(item: FixedExpense, due: string) {
    const cents = parseAmountToCents(amounts[`${item.id}:${due}`] ?? formatAmountInput(item.amountCents))
    if (cents == null) {
      finance.notify(t('form.amountError'))
      return
    }
    await createTransaction({
      type: 'gasto',
      amountCents: cents,
      merchant: item.name,
      categoryId: item.categoryId,
      side: item.side,
      unitId: item.unitId,
      date: todayISO(),
      account: finance.lastAccount,
      notes: '',
      fixedId: item.id,
      sourceId: null,
    }, [])
    finance.notify(t('fixed.paidToast'))
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/analisis')}>←</button>
        <div style={{ flex: 1 }}>
          <BrandLockup />
          <h1>{t('fixed.title')}</h1>
        </div>
      </header>
      <p className="muted">{t('fixed.intro')}</p>
      <h2>{t('fixed.month')}</h2>
      {rows.length === 0 ? <p className="muted">{t('fixed.empty')}</p> : rows.map((row) => (
        <div className="card" key={`${row.item.id}:${row.due}`}>
          <div className="row-between">
            <span className="chip" style={{ paddingLeft: 4 }}><Avatar icon={row.item.icon || categoryAvatar(finance.categories.find((category) => category.id === row.item.categoryId), row.item.categoryId).icon} color={row.item.color || categoryAvatar(finance.categories.find((category) => category.id === row.item.categoryId), row.item.categoryId).color} label={row.item.name} size={28} />{row.item.name}</span>
            <span className={row.txId ? 'money income' : 'money expense'}>{row.txId ? t('fixed.paid') : t('fixed.pending')}</span>
          </div>
          <p className="muted">{row.due} · {sideLabel(row.item.side)} · {finance.categoryName(row.item.categoryId)}</p>
          {row.txId ? (
            <button className="btn" type="button" onClick={() => go(`/m/${row.txId}`)}>{t('detail.edit')}</button>
          ) : (
            <div className="split">
              <input className="field" inputMode="decimal" aria-label={t('quick.amount')} value={amounts[`${row.item.id}:${row.due}`] ?? formatAmountInput(row.item.amountCents)} onChange={(event) => setAmounts((current) => ({ ...current, [`${row.item.id}:${row.due}`]: event.target.value }))} />
              <button className="btn primary" type="button" onClick={() => void pay(row.item, row.due)}>{t('fixed.pay')}</button>
            </div>
          )}
        </div>
      ))}
      <h2>{t('fixed.add')}</h2>
      <div className="card">
        <input className="field" value={name} placeholder={t('source.name')} onChange={(event) => setName(event.target.value)} />
        <input className="field" inputMode="decimal" value={amount} placeholder="0.00" onChange={(event) => setAmount(event.target.value)} />
        <AvatarPicker icon={icon} color={color} onChange={(next) => { setIcon(next.icon); setColor(next.color) }} />
        <select className="field" value={categoryId} onChange={(event) => { const next = event.target.value; setCategoryId(next); const look = categoryAvatar(finance.categories.find((category) => category.id === next), next); setIcon(look.icon); setColor(look.color) }}>
          {finance.categories.filter((category) => category.archived === 0 && category.type === 'gasto').map((category) => (
            <option key={category.id} value={category.id}>{categoryLabel(category.id, category.name)}</option>
          ))}
        </select>
        <div className="split">
          <select className="field" value={side} onChange={(event) => setSide(event.target.value as Side)}>
            <option value="personal">{t('side.personal')}</option>
            <option value="negocio">{t('side.business')}</option>
          </select>
          <select className="field" value={frequency} onChange={(event) => setFrequency(event.target.value as PayFrequency)}>
            {FREQUENCIES.map((item) => <option key={item} value={item}>{frequencyLabel(item)}</option>)}
          </select>
        </div>
        <label className="field-block">{t('fixed.dueDay')}
          <input className="field" inputMode="numeric" value={dueDay} onChange={(event) => setDueDay(event.target.value)} />
        </label>
        <button className="btn primary block" type="button" onClick={() => void add()}>{t('fixed.add')}</button>
      </div>
      {finance.fixedExpenses.filter((item) => item.archived === 0).map((item) => (
        <button key={item.id} className="btn" type="button" onClick={() => void saveFixedExpense({ ...item, archived: 1 }).then(() => finance.notify(t('fixed.removed')))}>{t('rules.delete')} {item.name}</button>
      ))}
    </div>
  )
}
