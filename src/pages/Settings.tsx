import { useEffect, useState } from 'react'
import { useFinance } from '../finance.tsx'
import { t } from '../lib/i18n.ts'
import { useI18n } from '../i18n.tsx'
import { formatBytes } from '../lib/text.ts'
import type { ThemeMode } from '../lib/types.ts'
import { isStandalone } from '../theme.ts'
import { cx } from '../lib/text.ts'
import { Dialog } from '../ui.tsx'
import { BrandLockup } from '../brand.tsx'
import { DemoButton } from './DemoButton.tsx'

export function SettingsPage() {
  const finance = useFinance()
  const { lang, setLang } = useI18n()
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
          <BrandLockup />
          <h1>{t('nav.more')}</h1>
        </div>
      </header>
      <section className="stack">
        <h2>{t('lang.choose')}</h2>
        <div className="seg" role="group" aria-label={t('lang.label')} data-testid="settings-lang">
          <button type="button" data-testid="settings-lang-en" className={cx(lang === 'en' && 'on')} onClick={() => setLang('en')}>English</button>
          <button type="button" data-testid="settings-lang-es" className={cx(lang === 'es' && 'on')} onClick={() => setLang('es')}>Español</button>
        </div>
        <p className="muted">{t('lang.settings')}</p>
      </section>
      <p className="muted">{t('settings.local')}</p>
      <section className="stack">
        <h2>{t('settings.appearance')}</h2>
        <div className="seg" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
            <button key={mode} type="button" className={cx(finance.theme === mode && 'on')} onClick={() => finance.setTheme(mode)}>
              {mode === 'light' ? t('settings.light') : mode === 'dark' ? t('settings.dark') : t('settings.system')}
            </button>
          ))}
        </div>
      </section>
      <div className="stack">
        <a className="link-row" href="#/unidades">{t('settings.units')}</a>
        <a className="link-row" href="#/reglas">{t('settings.rules')}</a>
        <a className="link-row" href="#/respaldo">{t('settings.backup')}</a>
        <a className="link-row" href="#/fuentes">{t('source.title')}</a>
        <a className="link-row" href="#/fijos">{t('fixed.title')}</a>
      </div>
      <section className="card">
        <h2>{t('settings.install')}</h2>
        {installed ? <p>{t('settings.installed')}</p> : null}
        {finance.installAvailable && !installed ? (
          <button className="btn primary block" type="button" onClick={() => void finance.promptInstall()}>{t('settings.installBtn')}</button>
        ) : null}
        {!installed && ios ? <p>{t('settings.ios')}</p> : null}
        {!installed && !ios ? <p>{t('settings.android')}</p> : null}
      </section>
      <section className="card">
        <h2>{t('settings.demo')}</h2>
        <p className="muted">{t('settings.demoHint')}</p>
        <DemoButton />
      </section>
      <p className="muted">
        {usage ? t('settings.using', { size: usage }) : ''}
        {persisted === true ? t('settings.persisted') : t('settings.backupHint')}
      </p>
      <button className="btn danger block" type="button" data-testid="clear-data" onClick={() => setAskWipe(true)}>{t('settings.clear')}</button>
      <Dialog
        open={askWipe}
        title={t('settings.clearTitle')}
        confirmLabel={t('settings.clearConfirm')}
        danger
        confirmTestId="clear-confirm"
        onClose={() => setAskWipe(false)}
        onConfirm={() => {
          setAskWipe(false)
          void finance.wipe()
        }}
      >
        <p>{t('settings.clearBody')}</p>
      </Dialog>
    </div>
  )
}
