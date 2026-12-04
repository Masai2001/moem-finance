import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { sideLabel, t } from '../lib/i18n.ts'
import { buildBackup, importBackup } from '../lib/backup.ts'
import { deliverFile, type Delivery } from '../lib/download.ts'
import { go } from '../router.ts'
import { BrandLockup } from '../brand.tsx'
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
      else finance.notify(t('backup.ready'))
    } catch {
      finance.notify(t('backup.fail'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <button className="back" type="button" aria-label={t('common.back')} onClick={() => go('/ajustes')}>←</button>
        <div style={{ flex: 1 }}>
          <BrandLockup />
          <h1>{t('backup.title')}</h1>
        </div>
      </header>
      <p>{t('backup.body')}</p>
      <button className="btn primary block" type="button" data-testid="export-backup" disabled={busy} onClick={() => void exportZip(false)}>
        {busy ? t('backup.working') : t('backup.full')}
      </button>
      <button className="btn block" type="button" disabled={busy} onClick={() => void exportZip(true)}>
        {t('backup.onlySide', { side: sideLabel(finance.side) })}
      </button>
      {file?.kind === 'link' ? (
        <FileLink url={file.url} filename={file.filename} label={t('backup.saveZip')} onDone={() => { URL.revokeObjectURL(file.url); setFile(null) }} />
      ) : null}
      <label className="btn block" style={{ textAlign: 'center' }}>
        {t('backup.import')}
        <input data-testid="import-backup" className="sr-input" type="file" accept=".zip,application/zip" onChange={(event) => {
          const next = event.target.files?.[0]
          event.target.value = ''
          if (next) setPending(next)
        }} />
      </label>
      <Dialog
        open={pending != null}
        title={t('backup.replaceTitle')}
        confirmLabel={t('backup.replace')}
        danger
        confirmTestId="confirm-import"
        onClose={() => setPending(null)}
        onConfirm={() => {
          const zip = pending
          setPending(null)
          if (!zip) return
          void importBackup(zip).then((result) => {
            finance.notify(t('backup.done', { transactions: result.transactions, photos: result.photos }))
          }).catch((error: unknown) => {
            const code = error instanceof Error ? error.message : ''
            finance.notify(code === 'backup-file' ? t('backup.badFile') : code === 'backup-version' ? t('backup.badVersion') : code === 'backup-incomplete' ? t('backup.incomplete') : t('backup.readFail'))
          })
        }}
      >
        <p>{t('backup.replaceBody')}</p>
      </Dialog>
    </div>
  )
}
