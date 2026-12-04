import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useFinance, usePhotos } from '../finance.tsx'
import { displayText, sideLabel, t } from '../lib/i18n.ts'
import { formatDayLong } from '../lib/dates.ts'
import { compressImage } from '../lib/images.ts'
import { formatMoney } from '../lib/money.ts'
import { MAX_PHOTOS } from '../lib/types.ts'
import { go } from '../router.ts'
import { Dialog } from '../ui.tsx'

export function DetailPage({ id }: { id: string }) {
  const finance = useFinance()
  const tx = finance.transactions.find((item) => item.id === id)
  const photos = usePhotos(id)
  const [urls, setUrls] = useState<{ id: string; url: string }[]>([])
  const [viewer, setViewer] = useState<number | null>(null)
  const [askDelete, setAskDelete] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const startX = useRef(0)

  useEffect(() => {
    if (!photos) return
    const next = photos.map((photo) => ({ id: photo.id, url: URL.createObjectURL(photo.blob) }))
    // oxlint-disable-next-line react/set-state-in-effect -- el object URL nace y muere con la foto
    setUrls(next)
    return () => next.forEach((item) => URL.revokeObjectURL(item.url))
  }, [photos])

  if (!tx) {
    return <div className="page"><p>{t('detail.notFound')}</p><button className="btn" type="button" onClick={() => go('/')}>{t('common.back')}</button></div>
  }
  const unit = finance.unitOf(tx.unitId)

  async function addFiles(list: FileList | null) {
    if (!list?.length || !tx) return
    const room = MAX_PHOTOS - tx.photoCount
    if (room <= 0) {
      finance.notify(t('detail.maxPhotos'))
      return
    }
    for (const file of [...list].slice(0, room)) {
      try {
        await finance.attachPhoto(tx.id, await compressImage(file))
      } catch {
        finance.notify(t('detail.badImage'))
      }
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => history.length > 1 ? history.back() : go('/')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">{tx.type === 'gasto' ? t('form.expense') : t('form.income')}</p>
          <h1 className={tx.type === 'ingreso' ? 'income' : 'expense'}>{tx.type === 'ingreso' ? '+' : ''}{formatMoney(tx.amountCents)}</h1>
        </div>
      </header>
      <h2>{displayText(tx.merchant, tx.labelKey, tx.demo === 1) || t('home.unnamed')}</h2>
      <p className="muted">{formatDayLong(tx.date)}</p>
      <div className="wrap-row">
        <span className="chip">{finance.categoryName(tx.categoryId)}</span>
        <span className="chip">{sideLabel(tx.side)}</span>
        {tx.side === 'negocio' ? <span className="chip"><i className="dot" style={{ background: unit?.color }} />{unit ? finance.unitTitle(unit) : sideLabel('negocio')}</span> : null}
        {tx.account ? <span className="chip">{tx.account}</span> : null}
      </div>
      {tx.notes ? <p>{displayText(tx.notes, tx.notesKey, tx.demo === 1)}</p> : null}
      {tx.photoCount === 0 ? <p className="banner">{t('home.noProof')}</p> : null}
      <div className="thumbs">
        {urls.map((photo, index) => (
          <button key={photo.id} className="thumb" type="button" onClick={() => setViewer(index)}>
            <img src={photo.url} alt={t('detail.proofAlt', { n: index + 1 })} />
          </button>
        ))}
      </div>
      <div className="split">
        <button className="btn" type="button" onClick={() => cameraRef.current?.click()}>{t('form.camera')}</button>
        <button className="btn" type="button" onClick={() => galleryRef.current?.click()}>{t('form.gallery')}</button>
      </div>
      <input ref={cameraRef} className="sr-input" type="file" accept="image/*" capture="environment" onChange={(event) => { void addFiles(event.target.files); event.target.value = '' }} />
      <input ref={galleryRef} className="sr-input" type="file" accept="image/*" multiple onChange={(event) => { void addFiles(event.target.files); event.target.value = '' }} />
      <button className="btn primary block" type="button" onClick={() => go(`/editar/${tx.id}`)}>{t('detail.edit')}</button>
      <button className="btn danger block" type="button" onClick={() => setAskDelete(true)}>{t('detail.delete')}</button>
      <Dialog
        open={askDelete}
        title={t('detail.deleteTitle')}
        confirmLabel={t('detail.delete')}
        danger
        onClose={() => setAskDelete(false)}
        onConfirm={() => {
          void finance.removeTx(tx.id).then(() => {
            finance.notify(t('detail.deleted'))
            go('/', true)
          })
        }}
      >
        <p>{t('detail.deleteBody')}</p>
      </Dialog>
      {viewer != null && urls[viewer] ? createPortal(
        <div
          className="viewer"
          role="dialog"
          aria-modal="true"
          onTouchStart={(event) => { startX.current = event.touches[0]?.clientX ?? 0 }}
          onTouchEnd={(event) => {
            const dx = (event.changedTouches[0]?.clientX ?? 0) - startX.current
            if (dx > 48) setViewer((current) => current == null ? current : Math.max(0, current - 1))
            if (dx < -48) setViewer((current) => current == null ? current : Math.min(urls.length - 1, current + 1))
          }}
        >
          <div className="viewer-bar">
            <button type="button" onClick={() => setViewer(null)}><X /> {t('detail.close')}</button>
            <span>{viewer + 1} / {urls.length}</span>
            <span>
              <button type="button" aria-label={t('detail.prev')} onClick={() => setViewer((current) => current == null ? current : Math.max(0, current - 1))}><ChevronLeft /></button>
              <button type="button" aria-label={t('detail.next')} onClick={() => setViewer((current) => current == null ? current : Math.min(urls.length - 1, current + 1))}><ChevronRight /></button>
            </span>
          </div>
          <img src={urls[viewer].url} alt={t('form.proofAlt')} />
        </div>,
        document.body,
      ) : null}
    </div>
  )
}
