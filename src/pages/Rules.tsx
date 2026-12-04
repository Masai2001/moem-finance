import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { deleteRule, restoreSystemRules, saveCategory, saveRule } from '../lib/db.ts'
import type { CategoryScope, Rule, TxType } from '../lib/types.ts'
import { go } from '../router.ts'

const empty = { pattern: '', type: 'gasto' as TxType | 'ambos', categoryId: 'materiales', unitId: '' }

export function RulesPage() {
  const finance = useFinance()
  const [draft, setDraft] = useState(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [catName, setCatName] = useState('')
  const [catType, setCatType] = useState<TxType>('gasto')
  const [catScope, setCatScope] = useState<CategoryScope>('negocio')
  const keywords = finance.rules.filter((rule) => rule.source !== 'aprendida').sort((a, b) => a.pattern.localeCompare(b.pattern, 'es'))
  const learned = finance.rules.filter((rule) => rule.source === 'aprendida').sort((a, b) => a.pattern.localeCompare(b.pattern, 'es'))

  async function save() {
    const pattern = draft.pattern.trim()
    if (pattern.length < 2) {
      finance.notify('Escribe al menos 2 letras.')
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
    finance.notify('Regla guardada')
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label="Volver" onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">Automático</p>
          <h1>Reglas</h1>
        </div>
      </header>
      <p className="muted">Si el comercio contiene el texto, MOEM Finance elige esa categoría. Si la corriges al guardar, la próxima vez manda lo que elegiste.</p>
      <div className="card">
        <label className="field-block">Texto
          <input className="field" value={draft.pattern} onChange={(event) => setDraft({ ...draft, pattern: event.target.value })} placeholder="Home Depot" />
        </label>
        <label className="field-block">Cuando es
          <select className="field" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as TxType | 'ambos' })}>
            <option value="gasto">Gasto</option>
            <option value="ingreso">Ingreso</option>
            <option value="ambos">Gasto o ingreso</option>
          </select>
        </label>
        <label className="field-block">Categoría
          <select className="field" value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })}>
            {finance.categories.filter((category) => category.archived === 0).map((category) => (
              <option key={category.id} value={category.id}>{category.name} · {category.type}</option>
            ))}
          </select>
        </label>
        <label className="field-block">Unidad
          <select className="field" value={draft.unitId} onChange={(event) => setDraft({ ...draft, unitId: event.target.value })}>
            <option value="">No cambiar unidad</option>
            {finance.units.filter((unit) => unit.archived === 0).map((unit) => <option key={unit.id} value={unit.id}>{unit.shortName}</option>)}
          </select>
        </label>
        <button className="btn primary block" type="button" onClick={() => void save()}>{editing ? 'Actualizar regla' : 'Agregar regla'}</button>
      </div>
      <div className="stack">
        {keywords.map((rule) => (
          <div className="card" key={rule.id}>
            <div className="row-between">
              <strong>{rule.pattern}</strong>
              <span className="muted">{rule.source === 'sistema' ? 'Original' : 'Tuya'}</span>
            </div>
            <p className="muted">{finance.categoryName(rule.categoryId)} · {rule.unitId ? finance.unitOf(rule.unitId)?.shortName : 'Cualquier unidad'} · {rule.type}</p>
            <div className="split">
              <button className="btn" type="button" onClick={() => { setEditing(rule.id); setDraft({ pattern: rule.pattern, type: rule.type, categoryId: rule.categoryId, unitId: rule.unitId ?? '' }) }}>Editar</button>
              <button className="btn danger" type="button" onClick={() => void deleteRule(rule.id)}>Borrar</button>
            </div>
          </div>
        ))}
      </div>
      <button className="btn" type="button" onClick={() => void restoreSystemRules().then(() => finance.notify('Reglas originales restauradas'))}>Restaurar reglas originales</button>
      <p className="hint">No borra lo que MOEM Finance aprendió ni las reglas que agregaste.</p>
      <h2>Aprendidas</h2>
      {learned.length === 0 ? <p className="muted">Todavía no corregiste ninguna.</p> : learned.map((rule) => (
        <div className="card" key={rule.id}>
          <strong>{rule.pattern}</strong>
          <p className="muted">{finance.categoryName(rule.categoryId)} · {rule.unitId ? finance.unitOf(rule.unitId)?.shortName : ''}</p>
          <button className="btn danger" type="button" onClick={() => void deleteRule(rule.id)}>Olvidar</button>
        </div>
      ))}
      <h2>Nueva categoría</h2>
      <div className="card">
        <input className="field" value={catName} placeholder="Nombre" onChange={(event) => setCatName(event.target.value)} />
        <div className="split">
          <select className="field" value={catType} onChange={(event) => setCatType(event.target.value as TxType)}>
            <option value="gasto">Gasto</option>
            <option value="ingreso">Ingreso</option>
          </select>
          <select className="field" value={catScope} onChange={(event) => setCatScope(event.target.value as CategoryScope)}>
            <option value="personal">Personal</option>
            <option value="negocio">Negocio</option>
            <option value="ambos">Ambos</option>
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
          }).then(() => {
            setCatName('')
            finance.notify('Categoría agregada')
          })
        }}>Agregar categoría</button>
      </div>
    </div>
  )
}
