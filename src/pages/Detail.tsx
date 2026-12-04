import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useFinance, usePhotos } from '../finance.tsx'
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
    return <div className="page"><p>No encontré ese movimiento.</p><button className="btn" type="button" onClick={() => go('/')}>Volver</button></div>
  }
  const unit = finance.unitOf(tx.unitId)

  async function addFiles(list: FileList | null) {
    if (!list?.length || !tx) return
    const room = MAX_PHOTOS - tx.photoCount
    if (room <= 0) {
      finance.notify('Máximo 8 fotos.')
      return
    }
    for (const file of [...list].slice(0, room)) {
      try {
        await finance.attachPhoto(tx.id, await compressImage(file))
      } catch {
        finance.notify('No pude usar esa imagen.')
      }
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label="Volver" onClick={() => history.length > 1 ? history.back() : go('/')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">{tx.type === 'gasto' ? 'Gasto' : 'Ingreso'}</p>
          <h1 className={tx.type === 'ingreso' ? 'income' : 'expense'}>{tx.type === 'ingreso' ? '+' : ''}{formatMoney(tx.amountCents)}</h1>
        </div>
      </header>
      <h2>{tx.merchant || 'Sin nombre'}</h2>
      <p className="muted">{formatDayLong(tx.date)}</p>
      <div className="wrap-row">
        <span className="chip">{finance.categoryName(tx.categoryId)}</span>
        <span className="chip">{tx.side === 'negocio' ? 'Negocio' : 'Personal'}</span>
        {tx.side === 'negocio' ? <span className="chip"><i className="dot" style={{ background: unit?.color }} />{unit?.shortName ?? 'Negocio'}</span> : null}
        {tx.account ? <span className="chip">{tx.account}</span> : null}
      </div>
      {tx.notes ? <p>{tx.notes}</p> : null}
      {tx.photoCount === 0 ? <p className="banner">Sin comprobante</p> : null}
      <div className="thumbs">
        {urls.map((photo, index) => (
          <button key={photo.id} className="thumb" type="button" onClick={() => setViewer(index)}>
            <img src={photo.url} alt={`Comprobante ${index + 1}`} />
          </button>
        ))}
      </div>
      <div className="split">
        <button className="btn" type="button" onClick={() => cameraRef.current?.click()}>Tomar foto</button>
        <button className="btn" type="button" onClick={() => galleryRef.current?.click()}>Subir captura</button>
      </div>
      <input ref={cameraRef} className="sr-input" type="file" accept="image/*" capture="environment" onChange={(event) => { void addFiles(event.target.files); event.target.value = '' }} />
      <input ref={galleryRef} className="sr-input" type="file" accept="image/*" multiple onChange={(event) => { void addFiles(event.target.files); event.target.value = '' }} />
      <button className="btn primary block" type="button" onClick={() => go(`/editar/${tx.id}`)}>Editar</button>
      <button className="btn danger block" type="button" onClick={() => setAskDelete(true)}>Eliminar</button>
      <Dialog
        open={askDelete}
        title="Eliminar movimiento"
        confirmLabel="Eliminar"
        danger
        onClose={() => setAskDelete(false)}
        onConfirm={() => {
          void finance.removeTx(tx.id).then(() => {
            finance.notify('Movimiento eliminado')
            go('/', true)
          })
        }}
      >
        <p>Se borra el movimiento y sus fotos de este teléfono.</p>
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
            <button type="button" onClick={() => setViewer(null)}><X /> Cerrar</button>
            <span>{viewer + 1} / {urls.length}</span>
            <span>
              <button type="button" aria-label="Anterior" onClick={() => setViewer((current) => current == null ? current : Math.max(0, current - 1))}><ChevronLeft /></button>
              <button type="button" aria-label="Siguiente" onClick={() => setViewer((current) => current == null ? current : Math.min(urls.length - 1, current + 1))}><ChevronRight /></button>
            </span>
          </div>
          <img src={urls[viewer].url} alt="Comprobante" />
        </div>,
        document.body,
      ) : null}
    </div>
  )
}
