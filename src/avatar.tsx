import { useState } from 'react'
import { GLYPHS, GLYPH_IDS, PALETTE, iconInk, isHexColor } from './lib/glyphs.ts'
import { t } from './lib/i18n.ts'
import { useI18n } from './i18n.tsx'
import { Sheet } from './ui.tsx'

export function Glyph({ id }: { id: string }) {
  const glyph = GLYPHS[id] ?? GLYPHS.spark
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={glyph.d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Avatar({ icon, color, label, size = 32 }: { icon: string; color: string; label: string; size?: number }) {
  return (
    <span className="avatar" role="img" aria-label={label} style={{ background: color, color: iconInk(color), width: size, height: size }}>
      <Glyph id={icon} />
    </span>
  )
}

export function AvatarPicker({ icon, color, onChange }: { icon: string; color: string; onChange: (next: { icon: string; color: string }) => void }) {
  const { lang } = useI18n()
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState(color)
  const name = (id: string) => (lang === 'en' ? GLYPHS[id]?.en : GLYPHS[id]?.es) ?? id
  return (
    <div className="avatar-picker">
      <button type="button" className="avatar-open" onClick={() => setOpen(true)} aria-label={t('avatar.title')}>
        <Avatar icon={icon} color={color} label={name(icon)} size={40} />
        <span>{t('avatar.title')}</span>
      </button>
      <Sheet open={open} title={t('avatar.title')} onClose={() => setOpen(false)}>
        <p className="label">{t('avatar.icon')}</p>
        <div className="icon-grid">
          {GLYPH_IDS.map((id) => (
            <button key={id} type="button" className={id === icon ? 'icon-cell on' : 'icon-cell'} aria-label={name(id)} aria-pressed={id === icon} onClick={() => onChange({ icon: id, color })}>
              <Avatar icon={id} color={color} label={name(id)} size={36} />
            </button>
          ))}
        </div>
        <p className="label">{t('avatar.color')}</p>
        <div className="color-grid">
          {PALETTE.map((swatch) => (
            <button key={swatch} type="button" className="color-cell" style={{ background: swatch }} aria-label={swatch} aria-pressed={color.toLowerCase() === swatch.toLowerCase()} onClick={() => onChange({ icon, color: swatch })} />
          ))}
        </div>
        <label className="field-block">{t('avatar.custom')}
          <input className="field" value={custom} onChange={(event) => setCustom(event.target.value)} onBlur={() => { if (isHexColor(custom)) onChange({ icon, color: custom.trim() }) }} />
        </label>
      </Sheet>
    </div>
  )
}
