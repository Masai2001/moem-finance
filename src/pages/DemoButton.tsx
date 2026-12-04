import { useState } from 'react'
import { useFinance } from '../finance.tsx'
import { t } from '../lib/i18n.ts'
import { Dialog } from '../ui.tsx'

export function DemoButton({ block = true }: { block?: boolean }) {
  const { loadExamples } = useFinance()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button className={block ? 'btn block' : 'btn'} type="button" data-testid="load-demo" onClick={() => setOpen(true)}>
        {t('demo.button')}
      </button>
      <Dialog
        open={open}
        title={t('demo.title')}
        confirmLabel={t('demo.confirm')}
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
        <p>{t('demo.body')}</p>
      </Dialog>
    </>
  )
}
