import { ChartColumn, Ellipsis, House, PiggyBank } from 'lucide-react'
import { Component, type ReactNode } from 'react'
import { FinanceProvider, useFinance } from './finance.tsx'
import { LanguageProvider, useI18n } from './i18n.tsx'
import { t } from './lib/i18n.ts'
import { AnalysisPage } from './pages/Analysis.tsx'
import { BackupPage } from './pages/Backup.tsx'
import { BudgetsPage } from './pages/Budgets.tsx'
import { DetailPage } from './pages/Detail.tsx'
import { FixedPage } from './pages/Fixed.tsx'
import { FormPage } from './pages/Form.tsx'
import { HomePage } from './pages/Home.tsx'
import { ReportPage } from './pages/Report.tsx'
import { RulesPage } from './pages/Rules.tsx'
import { QuickPage } from './pages/Quick.tsx'
import { SettingsPage } from './pages/Settings.tsx'
import { SourcesPage } from './pages/Sources.tsx'
import { UnitsPage } from './pages/Units.tsx'
import { useRoute, type Route } from './router.ts'
import { BrandSplash } from './brand.tsx'
import { cx } from './lib/text.ts'

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="splash">
          <div>
            <h1>{t('app.failed')}</h1>
            <p className="muted">{t('app.failedBody')}</p>
            <button className="btn primary" type="button" onClick={() => location.reload()}>{t('app.reload')}</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function Screen({ route }: { route: Route }) {
  if (route.name === 'analysis') return <AnalysisPage />
  if (route.name === 'budgets') return <BudgetsPage />
  if (route.name === 'settings') return <SettingsPage />
  if (route.name === 'new') return <FormPage />
  if (route.name === 'quick') return <QuickPage type={route.type} />
  if (route.name === 'sources') return <SourcesPage />
  if (route.name === 'fixed') return <FixedPage />
  if (route.name === 'edit') return <FormPage id={route.id} />
  if (route.name === 'detail') return <DetailPage id={route.id} />
  if (route.name === 'rules') return <RulesPage />
  if (route.name === 'units') return <UnitsPage />
  if (route.name === 'backup') return <BackupPage />
  if (route.name === 'report') return <ReportPage />
  return <HomePage />
}

function LanguageGate() {
  const { needsChoice, setLang, lang } = useI18n()
  if (!needsChoice) return null
  return (
    <div className="lang-gate" data-testid="lang-gate">
      <BrandSplash />
      <h1>{t('lang.choose')}</h1>
      <p className="muted">{t('lang.hint')}</p>
      <div className="seg" role="group" aria-label={t('lang.label')}>
        <button type="button" data-testid="lang-en" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
        <button type="button" data-testid="lang-es" className={lang === 'es' ? 'on' : ''} onClick={() => setLang('es')}>Español</button>
      </div>
    </div>
  )
}

function Shell() {
  const route = useRoute()
  const { toast } = useFinance()
  const showNav = route.name === 'home' || route.name === 'analysis' || route.name === 'budgets' || route.name === 'settings'
  return (
    <div className="app-frame">
      <LanguageGate />
      <Screen route={route} />
      {toast ? <div className="toast" role="status">{toast}</div> : null}
      {showNav ? (
        <nav className="bottom-nav no-print" aria-label={t('nav.main')}>
          <a className={cx('nav-link', route.name === 'home' && 'on')} href="#/" data-testid="nav-home"><House size={22} />{t('nav.home')}</a>
          <a className={cx('nav-link', route.name === 'analysis' && 'on')} href="#/analisis" data-testid="nav-analysis"><ChartColumn size={22} />{t('nav.analysis')}</a>
          <span className="fab-pair">
            <a className="fab-mini" href="#/rapido/gasto" data-testid="quick-expense">{t('nav.quickExpense')}</a>
            <a className="fab-mini income" href="#/rapido/ingreso" data-testid="quick-income">{t('nav.quickIncome')}</a>
          </span>
          <a className={cx('nav-link', route.name === 'budgets' && 'on')} href="#/presupuesto" data-testid="nav-budgets"><PiggyBank size={22} />{t('nav.budgets')}</a>
          <a className={cx('nav-link', route.name === 'settings' && 'on')} href="#/ajustes" data-testid="nav-settings"><Ellipsis size={22} />{t('nav.more')}</a>
        </nav>
      ) : null}
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <ErrorBoundary>
        <FinanceProvider>
          <Shell />
        </FinanceProvider>
      </ErrorBoundary>
    </LanguageProvider>
  )
}
