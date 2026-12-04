import { Camera, ImagePlus, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFinance } from '../finance.tsx'
import { todayISO, formatDay } from '../lib/dates.ts'
import { compressImage } from '../lib/images.ts'
import { formatAmountInput, parseAmountToCents } from '../lib/money.ts'
import { readReceipt } from '../lib/ocr.ts'
import { categoryFits, defaultCategoryId, planLearning, suggest } from '../lib/suggest.ts'
import { db } from '../lib/db.ts'
import { MAX_PHOTOS, type Side, type TxType } from '../lib/types.ts'
import { SideSwitch } from './PeriodBar.tsx'
import { go } from '../router.ts'
import { Block, Dialog } from '../ui.tsx'
import { cx } from '../lib/text.ts'

interface DraftPhoto {
  id: string
  blob: Blob
  url: string
  existing: boolean
}

export function FormPage({ id }: { id?: string }) {
  const finance = useFinance()
  const existing = id ? finance.transactions.find((tx) => tx.id === id) : undefined
  const urls = useRef<string[]>([])
  const touched = useRef({ amount: Boolean(existing), merchant: Boolean(existing), date: Boolean(existing), category: Boolean(existing), unit: Boolean(existing), side: Boolean(existing) })
  const [type, setType] = useState<TxType>(existing?.type ?? finance.lastType)
  const [amount, setAmount] = useState(existing ? formatAmountInput(existing.amountCents) : '')
  const [merchant, setMerchant] = useState(existing?.merchant ?? '')
  const [side, setSide] = useState<Side>(existing?.side ?? finance.side)
  const [unitId, setUnitId] = useState<string | null>(existing ? existing.unitId : finance.side === 'negocio' ? finance.lastUnitId : null)
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? '')
  const [date, setDate] = useState(existing?.date ?? todayISO())
  const [account, setAccount] = useState(existing?.account ?? finance.lastAccount)
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [photos, setPhotos] = useState<DraftPhoto[]>([])
  const [removed, setRemoved] = useState<string[]>([])
  const [ocrNote, setOcrNote] = useState('')
  const [raw, setRaw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [askMissing, setAskMissing] = useState(false)
  const [manualCategory, setManualCategory] = useState(Boolean(existing))
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const queue = useRef(Promise.resolve())

  useEffect(() => () => { urls.current.forEach((url) => URL.revokeObjectURL(url)) }, [])

  useEffect(() => {
    if (!id) return
    let cancel = false
    void db.photos.where('txId').equals(id).toArray().then((rows) => {
      if (cancel) return
      rows.sort((a, b) => a.createdAt - b.createdAt)
      setPhotos(rows.map((row) => {
        const url = URL.createObjectURL(row.blob)
        urls.current.push(url)
        return { id: row.id, blob: row.blob, url, existing: true }
      }))
    })
    return () => { cancel = true }
  }, [id])

  const suggestion = useMemo(
    () => suggest(merchant, type, finance.rules, finance.categories, touched.current.side ? side : null),
    [finance.categories, finance.rules, merchant, side, type],
  )

  useEffect(() => {
    const activeSide = !touched.current.side && suggestion ? suggestion.side : side
    if (!touched.current.side && suggestion && suggestion.side !== side) setSide(suggestion.side)
    const suggestedUnit = activeSide === 'negocio' && suggestion?.unitId && finance.units.some((unit) => unit.id === suggestion.unitId && unit.archived === 0)
      ? suggestion.unitId
      : null
    if (activeSide === 'personal') {
      if (unitId !== null) setUnitId(null)
    } else if (!touched.current.unit && suggestedUnit && suggestedUnit !== unitId) {
      setUnitId(suggestedUnit)
    } else if (activeSide === 'negocio' && !unitId) {
      setUnitId(suggestedUnit ?? finance.lastUnitId)
    }
    if (touched.current.category) return
    const suggestedCategory = finance.categories.find((category) => category.id === suggestion?.categoryId)
    const next = suggestion && categoryFits(suggestedCategory, type, activeSide)
      ? suggestion.categoryId
      : defaultCategoryId(type, activeSide, finance.categories)
    setCategoryId((current) => (current === next ? current : next))
  }, [finance.categories, finance.lastUnitId, finance.units, side, suggestion, type, unitId])

  const visible = finance.categories
    .filter((category) => categoryFits(category, type, side))
    .sort((a, b) => a.sort - b.sort)
  const learning = planLearning(merchant, type, categoryId, unitId, finance.rules, finance.categories, side)

  function track(blob: Blob): string {
    const url = URL.createObjectURL(blob)
    urls.current.push(url)
    return url
  }

  async function runOcr(blob: Blob) {
    try {
      const parsed = await readReceipt(blob, setOcrNote)
      setRaw((current) => (current ? `${current}\n---\n${parsed.raw}` : parsed.raw))
      if (!touched.current.amount && parsed.amountCents) setAmount(formatAmountInput(parsed.amountCents))
      if (!touched.current.merchant && parsed.merchant) setMerchant(parsed.merchant)
      if (!touched.current.date && parsed.date) setDate(parsed.date)
      const found = Boolean(parsed.amountCents || parsed.merchant || parsed.date)
      setOcrNote(found ? 'Revisa lo que leí. Puedes corregirlo.' : 'No encontré monto ni fecha claros. Escríbelos.')
    } catch {
      setOcrNote('No pude leer la foto. Escribe los datos.')
    }
  }

  async function takeFiles(list: FileList | null) {
    if (!list?.length) return
    const room = MAX_PHOTOS - photos.length
    if (room <= 0) {
      finance.notify('Máximo 8 fotos por movimiento.')
      return
    }
    const files = [...list].slice(0, room)
    if (list.length > room) finance.notify('Máximo 8 fotos por movimiento.')
    for (const file of files) {
      try {
        const blob = await compressImage(file)
        const draft = { id: crypto.randomUUID(), blob, url: track(blob), existing: false }
        setPhotos((current) => [...current, draft])
        queue.current = queue.current.then(() => runOcr(blob)).catch(() => undefined)
      } catch {
        finance.notify('No pude usar esa imagen. Prueba con JPG o PNG.')
      }
    }
  }

  async function persist(allowMissing: boolean) {
    const amountCents = parseAmountToCents(amount)
    if (amountCents == null) {
      setError('Escribe un monto mayor que cero.')
      return
    }
    if (!categoryId || !date || (side === 'negocio' && !unitId)) {
      setError('Revisa categoría, lado y fecha.')
      return
    }
    const droppedLastPhoto = Boolean(existing && existing.photoCount > 0 && photos.length === 0)
    if (photos.length === 0 && !allowMissing && (!existing || droppedLastPhoto)) {
      setAskMissing(true)
      return
    }
    setBusy(true)
    setError('')
    const input = { type, amountCents, merchant, categoryId, side, unitId: side === 'personal' ? null : unitId, date, account, notes }
    finance.setSide(side)
    const fresh = photos.filter((photo) => !photo.existing).map((photo) => photo.blob)
    try {
      if (existing) {
        await finance.saveEdit(existing.id, input, fresh, removed)
        finance.notify('Cambios guardados')
        go(`/m/${existing.id}`, true)
      } else {
        await finance.saveNew(input, fresh)
        navigator.vibrate?.(12)
        finance.notify(type === 'gasto' ? 'Gasto guardado' : 'Ingreso guardado')
        go('/', true)
      }
    } catch {
      setBusy(false)
    }
  }

  if (id && !existing) {
    return (
      <div className="page">
        <p>No encontré ese movimiento.</p>
        <button className="btn" type="button" onClick={() => go('/')}>Volver</button>
      </div>
    )
  }

  return (
    <form className="page form-page" onSubmit={(event) => { event.preventDefault(); void persist(false) }}>
      <div className="form-body">
      <header className="topbar">
        <button className="back" type="button" aria-label="Volver" onClick={() => history.length > 1 ? history.back() : go('/')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">{existing ? 'Editar' : 'Nuevo'}</p>
          <h1>{existing ? 'Movimiento' : 'Registrar'}</h1>
        </div>
      </header>

      <Block label="Comprobante" hint="Recibo, ticket o captura de Zelle.">
        <div className="photo-actions">
          <button className="photo-btn" type="button" onClick={() => cameraRef.current?.click()}>
            <Camera />
            Tomar foto
          </button>
          <button className="photo-btn" type="button" onClick={() => galleryRef.current?.click()}>
            <ImagePlus />
            Subir captura
          </button>
        </div>
        <input ref={cameraRef} className="sr-input" data-testid="camera-input" type="file" accept="image/*" capture="environment" onChange={(event) => { void takeFiles(event.target.files); event.target.value = '' }} />
        <input ref={galleryRef} className="sr-input" data-testid="gallery-input" type="file" accept="image/*" multiple onChange={(event) => { void takeFiles(event.target.files); event.target.value = '' }} />
      </Block>
      {photos.length > 0 ? (
        <div className="thumbs">
          {photos.map((photo) => (
            <div className="thumb" key={photo.id}>
              <img src={photo.url} alt="Comprobante" data-testid="photo-thumb" />
              <button type="button" aria-label="Quitar foto" onClick={() => {
                setPhotos((current) => current.filter((item) => item.id !== photo.id))
                if (photo.existing) setRemoved((current) => [...current, photo.id])
              }}><X size={16} /></button>
            </div>
          ))}
        </div>
      ) : null}
      {ocrNote ? <p className="hint" data-testid="ocr-status">{ocrNote}</p> : null}
      {raw ? <details><summary className="muted">Texto leído</summary><p className="hint" style={{ whiteSpace: 'pre-wrap' }}>{raw}</p></details> : null}

      <div className="seg" role="group" aria-label="Tipo">
        <button type="button" data-testid="type-gasto" className={cx(type === 'gasto' && 'on')} onClick={() => { touched.current.category = false; setManualCategory(false); setType('gasto') }}>Gasto</button>
        <button type="button" data-testid="type-ingreso" className={cx(type === 'ingreso' && 'on')} onClick={() => { touched.current.category = false; setManualCategory(false); setType('ingreso') }}>Ingreso</button>
      </div>
      <SideSwitch value={side} onChange={(next) => {
        touched.current.side = true
        touched.current.category = false
        setManualCategory(false)
        setSide(next)
        finance.setSide(next)
        if (next === 'personal') setUnitId(null)
        else setUnitId((current) => current ?? finance.lastUnitId)
      }} />

      <label className="amount-field">
        <span>$</span>
        <input
          data-testid="amount-input"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={amount}
          onChange={(event) => { touched.current.amount = true; setAmount(event.target.value) }}
        />
      </label>

      <Block label="Comercio o descripción">
        <input className="field" data-testid="merchant-input" value={merchant} autoComplete="off" spellCheck={false} placeholder="Home Depot, cliente, Zelle…" onChange={(event) => { touched.current.merchant = true; setMerchant(event.target.value) }} />
      </Block>

      {side === 'negocio' ? (
        <Block label="Unidad del negocio">
          <div className="wrap-row">
            {finance.activeUnits.map((item) => (
              <button key={item.id} type="button" data-testid={`unit-${item.id}`} className={cx('chip', unitId === item.id && 'on')} onClick={() => {
                touched.current.unit = true
                setUnitId(item.id)
              }}>
                <i className="dot" style={{ background: item.color }} />
                {item.shortName}
              </button>
            ))}
          </div>
        </Block>
      ) : null}

      <Block label="Categoría" hint={learning === 'upsert' ? 'Se recordará para la próxima vez.' : suggestion && !manualCategory ? `Sugerida por “${suggestion.pattern}”.` : undefined}>
        <div className="wrap-row">
          {visible.map((category) => (
            <button key={category.id} type="button" data-testid={`category-${category.id}`} className={cx('chip', categoryId === category.id && 'on')} onClick={() => { touched.current.category = true; setManualCategory(true); setCategoryId(category.id) }}>
              {category.name}
            </button>
          ))}
        </div>
      </Block>

      <div className="split">
        <Block label="Fecha">
          <div className="date-btn">
            <span>{formatDay(date)}</span>
            <input data-testid="date-input" type="date" value={date} onChange={(event) => { touched.current.date = true; setDate(event.target.value) }} />
          </div>
        </Block>
        <Block label="Cuenta">
          <input className="field" data-testid="account-input" list="cuentas" value={account} placeholder="Citi, Zelle…" onChange={(event) => setAccount(event.target.value)} />
          <datalist id="cuentas">
            {finance.accounts.map((item) => <option key={item.name} value={item.name} />)}
          </datalist>
        </Block>
      </div>
      <div className="wrap-row">
        {finance.accounts.slice(0, 6).map((item) => (
          <button key={item.name} type="button" className={cx('chip', account === item.name && 'on')} onClick={() => setAccount(item.name)}>{item.name}</button>
        ))}
      </div>

      <Block label="Notas">
        <textarea className="field" data-testid="notes-input" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Opcional" />
      </Block>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      </div>
      <div className="savebar">
        <button className="btn primary block" data-testid="save-tx" type="submit" disabled={busy}>{busy ? 'Guardando…' : existing ? 'Guardar cambios' : type === 'gasto' ? 'Guardar gasto' : 'Guardar ingreso'}</button>
        {photos.length === 0 ? <p className="hint">Sin foto queda marcado como Sin comprobante.</p> : null}
      </div>
      <Dialog
        open={askMissing}
        title="Sin comprobante"
        confirmLabel="Guardar sin comprobante"
        cancelLabel="Volver a la foto"
        confirmTestId="confirm-missing"
        onClose={() => setAskMissing(false)}
        onConfirm={() => { setAskMissing(false); void persist(true) }}
      >
        <p>Este movimiento se guardará marcado como Sin comprobante. Puedes añadir la foto después.</p>
      </Dialog>
    </form>
  )
}
