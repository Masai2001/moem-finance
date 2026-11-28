import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { Dialog } from '../ui.tsx'

export function DemoButton({ block = true }: { block?: boolean }) {
  const { loadExamples } = useFinance()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button className={block ? 'btn block' : 'btn'} type="button" data-testid="load-demo" onClick={() => setOpen(true)}>
        Cargar datos de ejemplo
      </button>
      <Dialog
        open={open}
        title="Datos de ejemplo"
        confirmLabel="Cargar ejemplos"
        confirmTestId="demo-confirm"
        busy={busy}
        onClose={() => { if (!busy) setOpen(false) }}
        onConfirm={() => {
          setBusy(true)
          void loadExamples().finally(() => {
            setBusy(false)
            setOpen(false)
          })
        }}
      >
        <p>Se agregan movimientos ficticios de varios meses, con fotos generadas. No reemplazan lo que ya registraste. Si los cargas otra vez, solo se sustituyen los ejemplos anteriores.</p>
      </Dialog>
    </>
  )
}
