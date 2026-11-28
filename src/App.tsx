import { ChartColumn, Ellipsis, House, PiggyBank, Plus } from 'lucide-react'
import { Component, type ReactNode } from 'react'
import { FinanceProvider, useFinance } from './finance.tsx'
import { AnalysisPage } from './pages/Analysis.tsx'
import { BackupPage } from './pages/Backup.tsx'
import { BudgetsPage } from './pages/Budgets.tsx'
import { DetailPage } from './pages/Detail.tsx'
import { FormPage } from './pages/Form.tsx'
import { HomePage } from './pages/Home.tsx'
import { ReportPage } from './pages/Report.tsx'
import { RulesPage } from './pages/Rules.tsx'
import { SettingsPage } from './pages/Settings.tsx'
import { UnitsPage } from './pages/Units.tsx'
import { useRoute, type Route } from './router.ts'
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
            <h1>Algo falló</h1>
            <p className="muted">Recarga MOEM Finance. Tus datos siguen en este teléfono.</p>
            <button className="btn primary" type="button" onClick={() => location.reload()}>Recargar</button>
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
  if (route.name === 'edit') return <FormPage id={route.id} />
  if (route.name === 'detail') return <DetailPage id={route.id} />
  if (route.name === 'rules') return <RulesPage />
  if (route.name === 'units') return <UnitsPage />
  if (route.name === 'backup') return <BackupPage />
  if (route.name === 'report') return <ReportPage />
  return <HomePage />
}

function Shell() {
  const route = useRoute()
  const { toast } = useFinance()
  const showNav = route.name === 'home' || route.name === 'analysis' || route.name === 'budgets' || route.name === 'settings'
  return (
    <div className="app-frame">
      <Screen route={route} />
      {toast ? <div className="toast" role="status">{toast}</div> : null}
      {showNav ? (
        <nav className="bottom-nav no-print" aria-label="Principal">
          <a className={cx('nav-link', route.name === 'home' && 'on')} href="#/" data-testid="nav-home"><House size={22} />Inicio</a>
          <a className={cx('nav-link', route.name === 'analysis' && 'on')} href="#/analisis" data-testid="nav-analysis"><ChartColumn size={22} />Análisis</a>
          <a className="fab" href="#/nuevo" data-testid="fab-add" aria-label="Registrar movimiento"><Plus size={30} /></a>
          <a className={cx('nav-link', route.name === 'budgets' && 'on')} href="#/presupuesto" data-testid="nav-budgets"><PiggyBank size={22} />Presupuesto</a>
          <a className={cx('nav-link', route.name === 'settings' && 'on')} href="#/ajustes" data-testid="nav-settings"><Ellipsis size={22} />Más</a>
        </nav>
      ) : null}
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <FinanceProvider>
        <Shell />
      </FinanceProvider>
    </ErrorBoundary>
  )
}
