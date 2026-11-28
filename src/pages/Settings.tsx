import { useEffect, useState } from 'react'
import { useFinance } from '../finance.tsx'
import { formatBytes } from '../lib/text.ts'
import type { ThemeMode } from '../lib/types.ts'
import { isStandalone } from '../theme.ts'
import { cx } from '../lib/text.ts'
import { Dialog } from '../ui.tsx'
import { DemoButton } from './DemoButton.tsx'

export function SettingsPage() {
  const finance = useFinance()
  const [usage, setUsage] = useState('')
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [askWipe, setAskWipe] = useState(false)
  const installed = isStandalone()
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  useEffect(() => {
    void navigator.storage?.estimate?.().then((estimate) => {
      if (estimate.usage != null) setUsage(formatBytes(estimate.usage))
    })
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [finance.transactions.length])

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Masai</p>
          <h1>Más</h1>
        </div>
      </header>
      <p className="muted">Todo queda en este teléfono. Sin cuenta.</p>
      <section className="stack">
        <h2>Apariencia</h2>
        <div className="seg" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
            <button key={mode} type="button" className={cx(finance.theme === mode && 'on')} onClick={() => finance.setTheme(mode)}>
              {mode === 'light' ? 'Claro' : mode === 'dark' ? 'Oscuro' : 'Sistema'}
            </button>
          ))}
        </div>
      </section>
      <div className="stack">
        <a className="link-row" href="#/unidades">Unidades de negocio</a>
        <a className="link-row" href="#/reglas">Reglas y categorías</a>
        <a className="link-row" href="#/respaldo">Respaldo</a>
      </div>
      <section className="card">
        <h2>Instalar</h2>
        {installed ? <p>MOEM Finance está en la pantalla de inicio.</p> : null}
        {finance.installAvailable && !installed ? (
          <button className="btn primary block" type="button" onClick={() => void finance.promptInstall()}>Instalar MOEM Finance</button>
        ) : null}
        {!installed && ios ? <p>En iPhone o iPad: botón Compartir, luego Agregar a inicio.</p> : null}
        {!installed && !ios ? <p>En Android: menú de Chrome, Instalar aplicación o Agregar a pantalla principal.</p> : null}
      </section>
      <section className="card">
        <h2>Datos de ejemplo</h2>
        <p className="muted">Movimientos ficticios para probar listas, gráficas y fotos. No son tus datos.</p>
        <DemoButton />
      </section>
      <p className="muted">
        {usage ? `Usando ${usage} en este teléfono. ` : ''}
        {persisted === true ? 'El navegador prometió no borrar los datos.' : 'Exporta un respaldo de vez en cuando.'}
      </p>
      <button className="btn danger block" type="button" data-testid="clear-data" onClick={() => setAskWipe(true)}>Borrar movimientos</button>
      <Dialog
        open={askWipe}
        title="Borrar datos"
        confirmLabel="Borrar todo"
        danger
        confirmTestId="clear-confirm"
        onClose={() => setAskWipe(false)}
        onConfirm={() => {
          setAskWipe(false)
          void finance.wipe()
        }}
      >
        <p>Se borran movimientos, fotos y presupuestos de este teléfono. Las unidades y las reglas se quedan. Exporta un respaldo antes si lo vas a necesitar.</p>
      </Dialog>
    </div>
  )
}
