import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { buildBackup, importBackup } from '../lib/backup.ts'
import { deliverFile, type Delivery } from '../lib/download.ts'
import { go } from '../router.ts'
import { Dialog, FileLink } from '../ui.tsx'

export function BackupPage() {
  const finance = useFinance()
  const [file, setFile] = useState<Delivery | null>(null)
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<File | null>(null)

  async function exportZip(onlySide: boolean) {
    setBusy(true)
    try {
      const backup = await buildBackup(onlySide ? finance.side : null)
      const delivery = await deliverFile(backup.blob, backup.filename, 'application/zip')
      if (delivery.kind === 'link') setFile(delivery)
      else finance.notify('Respaldo listo para compartir.')
    } catch {
      finance.notify('No pude crear el respaldo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label="Volver" onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">Este teléfono</p>
          <h1>Respaldo</h1>
        </div>
      </header>
      <p>El ZIP trae movimientos, reglas, unidades y fotos. Guárdalo en Drive o en Archivos. Sin ese archivo, si borras la app se pierde todo.</p>
      <button className="btn primary block" type="button" data-testid="export-backup" disabled={busy} onClick={() => void exportZip(false)}>
        {busy ? 'Creando ZIP…' : 'Respaldo completo'}
      </button>
      <button className="btn block" type="button" disabled={busy} onClick={() => void exportZip(true)}>
        Solo {finance.side === 'negocio' ? 'Negocio' : 'Personal'}
      </button>
      {file?.kind === 'link' ? (
        <FileLink url={file.url} filename={file.filename} label="Guardar ZIP" onDone={() => { URL.revokeObjectURL(file.url); setFile(null) }} />
      ) : null}
      <label className="btn block" style={{ textAlign: 'center' }}>
        Importar respaldo
        <input data-testid="import-backup" className="sr-input" type="file" accept=".zip,application/zip" onChange={(event) => {
          const next = event.target.files?.[0]
          event.target.value = ''
          if (next) setPending(next)
        }} />
      </label>
      <Dialog
        open={pending != null}
        title="Reemplazar datos"
        confirmLabel="Reemplazar todo"
        danger
        confirmTestId="confirm-import"
        onClose={() => setPending(null)}
        onConfirm={() => {
          const zip = pending
          setPending(null)
          if (!zip) return
          void importBackup(zip).then((result) => {
            finance.notify(`Listo: ${result.transactions} movimientos y ${result.photos} fotos.`)
          }).catch((error: unknown) => {
            finance.notify(error instanceof Error ? error.message : 'No pude leer el respaldo.')
          })
        }}
      >
        <p>Esto reemplaza todo lo que hay en este teléfono, incluidas las fotos.</p>
      </Dialog>
    </div>
  )
}
