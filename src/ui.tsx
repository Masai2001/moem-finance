import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from './lib/i18n.ts'
import { cx } from './lib/text.ts'

export function Dialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  danger = false,
  busy = false,
  confirmTestId,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  busy?: boolean
  confirmTestId?: string
  onConfirm: () => void
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="modal-root">
      <button className="backdrop" aria-label={t('common.close')} onClick={onClose} />
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <h2 id="dialog-title">{title}</h2>
        <div>{children}</div>
        <div className="modal-actions">
          <button className="btn" onClick={onClose} type="button">{cancelLabel ?? t('common.cancel')}</button>
          <button className={cx('btn', danger ? 'danger' : 'primary')} data-testid={confirmTestId} disabled={busy} onClick={onConfirm} type="button">
            {busy ? t('common.wait') : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])
  if (!open) return null
  return createPortal(
    <div className="sheet-root">
      <button className="backdrop" aria-label={t('common.close')} onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="row-between">
          <h2 id="sheet-title">{title}</h2>
          <button className="btn ghost" type="button" onClick={onClose}>{t('common.close')}</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function Block({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="field-block">
      <div className="label">{label}</div>
      {children}
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  )
}

export function FileLink({ url, filename, label, onDone }: { url: string; filename: string; label: string; onDone: () => void }) {
  return (
    <div className="card">
      <p>{t('file.hint')}</p>
      <a className="btn primary block" href={url} download={filename}>{label}</a>
      <button className="btn ghost block" type="button" onClick={onDone}>{t('file.done')}</button>
    </div>
  )
}
