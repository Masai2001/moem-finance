import { useMemo, useState } from 'react'
import { useFinance } from '../finance.tsx'
import { todayISO } from '../lib/dates.ts'
import { Avatar } from '../avatar.tsx'
import { categoryAvatar } from '../lib/avatar.ts'
import { categoryLabel, t } from '../lib/i18n.ts'
import { parseAmountToCents } from '../lib/money.ts'
import { defaultCategoryId } from '../lib/suggest.ts'
import type { Side, TxType } from '../lib/types.ts'
import { go } from '../router.ts'
import { cx } from '../lib/text.ts'
import { SideSwitch } from './PeriodBar.tsx'

export function QuickPage({ type }: { type: TxType }) {
  const finance = useFinance()
  const preset = new URLSearchParams(location.hash.split('?')[1] ?? '')
  const [side, setSide] = useState<Side>(finance.side)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())
  const [sourceId, setSourceId] = useState(preset.get('fuente') ?? '')
  const [fixedId, setFixedId] = useState(preset.get('fijo') ?? '')
  const remembered = finance.lastCategory(side, type)
  const [categoryId, setCategoryId] = useState(remembered || defaultCategoryId(type, side, finance.categories))
  const [busy, setBusy] = useState(false)
  const sources = finance.sources.filter((source) => source.archived === 0 && source.side === side)
  const fixed = finance.fixedExpenses.filter((item) => item.archived === 0 && item.side === side)
  const categories = useMemo(
    () => finance.categories.filter((category) => category.archived === 0 && category.type === type && (category.scope === 'ambos' || category.scope === side)),
    [finance.categories, side, type],
  )

  function chooseFixed(id: string) {
    setFixedId(id)
    const item = fixed.find((entry) => entry.id === id)
    if (!item) return
    setCategoryId(item.categoryId)
    if (!amount) setAmount((item.amountCents / 100).toFixed(2))
  }

  function chooseSource(id: string) {
    setSourceId(id)
    const source = sources.find((entry) => entry.id === id)
    if (source?.amountCents && !amount) setAmount((source.amountCents / 100).toFixed(2))
  }

  async function save() {
    const amountCents = parseAmountToCents(amount)
    if (amountCents == null) {
      finance.notify(t('form.amountError'))
      return
    }
    const source = sources.find((entry) => entry.id === sourceId)
    const bill = fixed.find((entry) => entry.id === fixedId)
    setBusy(true)
    try {
      const id = await finance.saveNew({
        type,
        amountCents,
        merchant: source?.name || bill?.name || '',
        categoryId: categoryId || defaultCategoryId(type, side, finance.categories),
        side,
        unitId: side === 'negocio' ? (bill?.unitId ?? finance.lastUnitId) : null,
        date,
        account: finance.lastAccount,
        notes: '',
        sourceId: type === 'ingreso' ? sourceId || null : null,
        fixedId: type === 'gasto' ? fixedId || null : null,
      }, [])
      finance.notify(type === 'gasto' ? t('form.savedExpense') : t('form.savedIncome'))
      go(`/m/${id}`, true)
    } catch {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/')}>←</button>
        <div style={{ flex: 1 }}>
          <h1>{type === 'gasto' ? t('form.expense') : t('form.income')}</h1>
        </div>
      </header>
      <SideSwitch value={side} onChange={(next) => { setSide(next); finance.setSide(next); setFixedId(''); setSourceId(''); setCategoryId(finance.lastCategory(next, type) || defaultCategoryId(type, next, finance.categories)) }} />
      <label className="amount-field">
        <span>$</span>
        <input data-testid="quick-amount" inputMode="decimal" autoFocus placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} />
      </label>
      {type === 'ingreso' ? (
        <div className="wrap-row" aria-label={t('source.title')}>
          <button type="button" className={cx('chip', sourceId === '' && 'on')} onClick={() => setSourceId('')}>{t('quick.noSource')}</button>
          {sources.map((source) => (
            <button key={source.id} type="button" className={cx('chip', sourceId === source.id && 'on')} onClick={() => chooseSource(source.id)}><Avatar icon={source.icon || 'dollar'} color={source.color || '#2EB84B'} label={source.name} size={22} />{source.name}</button>
          ))}
        </div>
      ) : (
        <div className="wrap-row" aria-label={t('fixed.title')}>
          <button type="button" className={cx('chip', fixedId === '' && 'on')} onClick={() => setFixedId('')}>{t('quick.noFixed')}</button>
          {fixed.map((item) => (
            <button key={item.id} type="button" className={cx('chip', fixedId === item.id && 'on')} onClick={() => chooseFixed(item.id)}><Avatar icon={item.icon || categoryAvatar(finance.categories.find((category) => category.id === item.categoryId), item.categoryId).icon} color={item.color || categoryAvatar(finance.categories.find((category) => category.id === item.categoryId), item.categoryId).color} label={item.name} size={22} />{item.name}</button>
          ))}
        </div>
      )}
      <div className="wrap-row">
        {categories.map((category) => (
          <button key={category.id} type="button" className={cx('chip', categoryId === category.id && 'on')} onClick={() => setCategoryId(category.id)}><Avatar icon={categoryAvatar(category).icon} color={categoryAvatar(category).color} label={categoryLabel(category.id, category.name)} size={22} />{categoryLabel(category.id, category.name)}</button>
        ))}
      </div>
      <label className="field-block">{t('quick.today')}
        <input className="field" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      <button className="btn primary block" type="button" disabled={busy} onClick={() => void save()}>{busy ? t('form.saving') : t('quick.save')}</button>
      <button className="btn" type="button" onClick={() => go(`/nuevo`)}>{t('quick.more')}</button>
    </div>
  )
}
