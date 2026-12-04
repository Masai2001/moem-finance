import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { Avatar, AvatarPicker } from '../avatar.tsx'
import { categoryAvatar } from '../lib/avatar.ts'
import { categoryLabel, sideLabel, t, typeLabel } from '../lib/i18n.ts'
import { deleteRule, restoreSystemRules, saveCategory, saveRule } from '../lib/db.ts'
import type { CategoryScope, Rule, TxType } from '../lib/types.ts'
import { BrandLockup } from '../brand.tsx'
import { go } from '../router.ts'

const empty = { pattern: '', type: 'gasto' as TxType | 'ambos', categoryId: 'materiales', unitId: '' }

export function RulesPage() {
  const finance = useFinance()
  const [draft, setDraft] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [catName, setCatName] = useState('')
  const [catType, setCatType] = useState<TxType>('gasto')
  const [catScope, setCatScope] = useState<CategoryScope>('negocio')
  const [catIcon, setCatIcon] = useState('spark')
  const [catColor, setCatColor] = useState('#2EB84B')
  const keywords = finance.rules.filter((rule) => rule.source !== 'aprendida').sort((a, b) => a.pattern.localeCompare(b.pattern, 'es'))
  const learned = finance.rules.filter((rule) => rule.source === 'aprendida').sort((a, b) => a.pattern.localeCompare(b.pattern, 'es'))

  async function save() {
    const pattern = draft.pattern.trim()
    if (pattern.length < 2) {
      finance.notify(t('rules.short'))
      return
    }
    const rule: Rule = {
      id: editing ?? `user-${crypto.randomUUID()}`,
      pattern,
      categoryId: draft.categoryId,
      unitId: draft.unitId || null,
      side: draft.unitId ? 'negocio' : 'personal',
      type: draft.type,
      source: editing && finance.rules.find((item) => item.id === editing)?.source === 'sistema' ? 'sistema' : 'usuario',
    }
    await saveRule(rule)
    setDraft(empty)
    setEditing(null)
    finance.notify(t('rules.saved'))
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <BrandLockup />
          <h1>{t('rules.title')}</h1>
        </div>
      </header>
      <p className="muted">{t('rules.intro')}</p>
      <div className="card">
        <label className="field-block">{t('rules.text')}
          <input className="field" value={draft.pattern} onChange={(event) => setDraft({ ...draft, pattern: event.target.value })} placeholder="Home Depot" />
        </label>
        <label className="field-block">{t('rules.when')}
          <select className="field" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as TxType | 'ambos' })}>
            <option value="gasto">{t('form.expense')}</option>
            <option value="ingreso">{t('form.income')}</option>
            <option value="ambos">{t('rules.either')}</option>
          </select>
        </label>
        <label className="field-block">{t('form.category')}
          <select className="field" value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })}>
            {finance.categories.filter((category) => category.archived === 0).map((category) => (
              <option key={category.id} value={category.id}>{categoryLabel(category.id, category.name)} · {typeLabel(category.type)}</option>
            ))}
          </select>
        </label>
        <label className="field-block">{t('rules.unit')}
          <select className="field" value={draft.unitId} onChange={(event) => setDraft({ ...draft, unitId: event.target.value })}>
            <option value="">{t('rules.anyUnit')}</option>
            {finance.activeUnits.map((unit) => <option key={unit.id} value={unit.id}>{finance.unitTitle(unit)}</option>)}
          </select>
        </label>
        <button className="btn primary block" type="button" onClick={() => void save()}>{editing ? t('rules.update') : t('rules.add')}</button>
      </div>
      <div className="stack">
        {keywords.map((rule) => (
          <div className="card" key={rule.id}>
            <div className="row-between">
              <strong>{rule.pattern}</strong>
              <span className="muted">{rule.source === 'sistema' ? t('rules.original') : t('rules.yours')}</span>
            </div>
            <p className="muted">{finance.categoryName(rule.categoryId)} · {rule.unitId ? finance.unitTitle(finance.unitOf(rule.unitId)) : t('rules.anyUnitShort')} · {typeLabel(rule.type)} · {rule.side ? sideLabel(rule.side) : ''}</p>
            <div className="split">
              <button className="btn" type="button" onClick={() => { setEditing(rule.id); setDraft({ pattern: rule.pattern, type: rule.type, categoryId: rule.categoryId, unitId: rule.unitId ?? '' }) }}>{t('rules.edit')}</button>
              <button className="btn danger" type="button" onClick={() => void deleteRule(rule.id)}>{t('rules.delete')}</button>
            </div>
          </div>
        ))}
      </div>
      <button className="btn" type="button" onClick={() => void restoreSystemRules().then(() => finance.notify(t('rules.restored')))}>{t('rules.restore')}</button>
      <p className="hint">{t('rules.restoreHint')}</p>
      <h2>{t('rules.learned')}</h2>
      {learned.length === 0 ? <p className="muted">{t('rules.noneLearned')}</p> : learned.map((rule) => (
        <div className="card" key={rule.id}>
          <strong>{rule.pattern}</strong>
          <p className="muted">{finance.categoryName(rule.categoryId)} · {rule.unitId ? finance.unitTitle(finance.unitOf(rule.unitId)) : ''}</p>
          <button className="btn danger" type="button" onClick={() => void deleteRule(rule.id)}>{t('rules.forget')}</button>
        </div>
      ))}
      <h2>{t('avatar.title')}</h2>
      {finance.categories.filter((category) => category.archived === 0).map((category) => {
        const look = categoryAvatar(category)
        return (
          <div className="card" key={category.id}>
            <div className="row-between"><Avatar {...look} label={categoryLabel(category.id, category.name)} /><span>{categoryLabel(category.id, category.name)}</span></div>
            <AvatarPicker icon={look.icon} color={look.color} onChange={(next) => void saveCategory({ ...category, ...next })} />
          </div>
        )
      })}
      <h2>{t('rules.newCategory')}</h2>
      <div className="card">
        <AvatarPicker icon={catIcon} color={catColor} onChange={(next) => { setCatIcon(next.icon); setCatColor(next.color) }} />
        <input className="field" value={catName} placeholder={t('units.namePh')} onChange={(event) => setCatName(event.target.value)} />
        <div className="split">
          <select className="field" value={catType} onChange={(event) => setCatType(event.target.value as TxType)}>
            <option value="gasto">{t('form.expense')}</option>
            <option value="ingreso">{t('form.income')}</option>
          </select>
          <select className="field" value={catScope} onChange={(event) => setCatScope(event.target.value as CategoryScope)}>
            <option value="personal">{sideLabel('personal')}</option>
            <option value="negocio">{sideLabel('negocio')}</option>
            <option value="ambos">{t('rules.both')}</option>
          </select>
        </div>
        <button className="btn" type="button" onClick={() => {
          const name = catName.trim()
          if (name.length < 2) return
          void saveCategory({
            id: `cat-${crypto.randomUUID()}`,
            name,
            type: catType,
            scope: catScope,
            archived: 0,
            sort: 50,
            icon: catIcon,
            color: catColor,
          }).then(() => {
            setCatName('')
            finance.notify(t('rules.categoryAdded'))
          })
        }}>{t('rules.addCategory')}</button>
      </div>
    </div>
  )
}
