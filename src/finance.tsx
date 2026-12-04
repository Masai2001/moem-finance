import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { addPhotoToTransaction, clearTransactions, createTransaction, db, deleteTransaction, ensureSeed, holdStorage, isQuotaError, updateTransaction } from './lib/db.ts'
import { loadDemo } from './lib/demo.ts'
import { startOfMonth, todayISO } from './lib/dates.ts'
import type { Account, Budget, Category, FixedExpense, IncomeSource, PeriodState, PhotoRecord, Rule, Side, ThemeMode, Transaction, TxInput, TxType, Unit } from './lib/types.ts'
import { BrandSplash } from './brand.tsx'
import { useI18n } from './i18n.tsx'
import { categoryLabel, LANG_STORAGE, t, unitLabel } from './lib/i18n.ts'
import { applyTheme, readTheme } from './theme.ts'

interface InstallPrompt extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export interface FinanceValue {
  transactions: Transaction[]
  units: Unit[]
  categories: Category[]
  rules: Rule[]
  budgets: Budget[]
  accounts: Account[]
  sources: IncomeSource[]
  fixedExpenses: FixedExpense[]
  activeUnits: Unit[]
  side: Side
  setSide: (side: Side) => void
  period: PeriodState
  setPeriod: (period: PeriodState) => void
  unitFilter: string
  setUnitFilter: (id: string) => void
  theme: ThemeMode
  setTheme: (mode: ThemeMode) => void
  toast: string | null
  notify: (message: string) => void
  installAvailable: boolean
  promptInstall: () => Promise<void>
  lastUnitId: string
  lastType: TxType
  lastAccount: string
  lastCategory: (side: Side, type: TxType) => string
  categoryName: (id: string) => string
  unitOf: (id: string | null | undefined) => Unit | undefined
  unitTitle: (unit: Unit | undefined, field?: 'name' | 'shortName') => string
  saveNew: (input: TxInput, photos: Blob[]) => Promise<string>
  saveEdit: (id: string, input: TxInput, add: Blob[], removeIds: string[]) => Promise<void>
  removeTx: (id: string) => Promise<void>
  attachPhoto: (txId: string, blob: Blob) => Promise<void>
  loadExamples: () => Promise<void>
  wipe: () => Promise<void>
}

const FinanceContext = createContext<FinanceValue | null>(null)

function sortTx(rows: Transaction[]): Transaction[] {
  return rows.slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { lang, setLang } = useI18n()
  const [ready, setReady] = useState(false)
  const [bootError, setBootError] = useState<string | null>(null)
  const [theme, setThemeState] = useState<ThemeMode>(() => readTheme())
  const [toast, setToast] = useState<string | null>(null)
  const [installEvent, setInstallEvent] = useState<InstallPrompt | null>(null)
  const today = todayISO()
  const [period, setPeriod] = useState<PeriodState>({ mode: 'mes', anchor: today, from: startOfMonth(today), to: today })
  const [unitFilter, setUnitFilter] = useState('todas')
  const [side, setSideState] = useState<Side>(() => (localStorage.getItem('moem-finance-side') === 'negocio' ? 'negocio' : 'personal'))
  const sideApplied = useRef(false)

  const setSide = useCallback((next: Side) => {
    setSideState(next)
    localStorage.setItem('moem-finance-side', next)
    void db.settings.put({ key: 'side', value: next })
  }, [])

  useEffect(() => {
    ensureSeed().then(() => setReady(true)).catch(() => setBootError(t('app.bootError')))
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if (readTheme() === 'system') applyTheme('system') }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as InstallPrompt)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const transactions = useLiveQuery(async () => (ready ? sortTx(await db.transactions.toArray()) : null), [ready])
  const units = useLiveQuery(async () => (ready ? (await db.units.toArray()).sort((a, b) => a.sort - b.sort) : null), [ready])
  const categories = useLiveQuery(async () => (ready ? (await db.categories.toArray()).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'es')) : null), [ready])
  const rules = useLiveQuery(async () => (ready ? db.rules.toArray() : null), [ready])
  const budgets = useLiveQuery(async () => (ready ? db.budgets.toArray() : null), [ready])
  const accounts = useLiveQuery(async () => {
    if (!ready) return null
    const rows = await db.accounts.toArray()
    return rows.sort((a, b) => b.lastUsed - a.lastUsed || a.name.localeCompare(b.name, 'es'))
  }, [ready])
  const settings = useLiveQuery(async () => (ready ? db.settings.toArray() : null), [ready])
  const sources = useLiveQuery(async () => (ready ? (await db.sources.toArray()).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'es')) : null), [ready])
  const fixedExpenses = useLiveQuery(async () => (ready ? (await db.fixedExpenses.toArray()).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'es')) : null), [ready])

  useEffect(() => {
    if (!settings || sideApplied.current) return
    sideApplied.current = true
    const stored = settings.find((item) => item.key === 'side')?.value
    if (stored === 'personal' || stored === 'negocio') {
      setSideState(stored)
      localStorage.setItem('moem-finance-side', stored)
    }
    const storedLang = settings.find((item) => item.key === 'lang')?.value
    if ((storedLang === 'en' || storedLang === 'es') && !localStorage.getItem(LANG_STORAGE)) setLang(storedLang)
  }, [setLang, settings])

  const notify = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 2600)
  }, [])

  const fail = useCallback((error: unknown, fallback: string): never => {
    notify(isQuotaError(error) ? t('notify.quota') : fallback)
    throw error
  }, [notify])

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode)
    applyTheme(mode)
  }, [])

  const value = useMemo<FinanceValue | null>(() => {
    if (!ready || !transactions || !units || !categories || !rules || !budgets || !accounts || !settings || !sources || !fixedExpenses) return null
    const setting = (key: string) => settings.find((item) => item.key === key)?.value ?? ''
    const lastType = setting('lastType') === 'ingreso' ? 'ingreso' : 'gasto'
    return {
      transactions,
      units,
      categories,
      rules,
      budgets,
      accounts,
      sources,
      fixedExpenses,
      activeUnits: units.filter((unit) => unit.archived === 0 && unit.kind === 'negocio'),
      side,
      setSide,
      period,
      setPeriod,
      unitFilter,
      setUnitFilter,
      theme,
      setTheme,
      toast,
      notify,
      installAvailable: installEvent != null,
      promptInstall: async () => {
        if (!installEvent) return
        await installEvent.prompt()
        setInstallEvent(null)
      },
      lastUnitId: setting('lastUnitId') && setting('lastUnitId') !== 'personal' ? setting('lastUnitId') : 'handyman',
      lastType,
      lastAccount: setting('lastAccount'),
      lastCategory: (entrySide, entryType) => setting(`lastCategory:${entrySide}:${entryType}`),
      categoryName: (id: string) => categoryLabel(id, categories.find((category) => category.id === id)?.name),
      unitOf: (id: string | null | undefined) => (id ? units.find((unit) => unit.id === id) : undefined),
      unitTitle: (unit: Unit | undefined, field: 'name' | 'shortName' = 'shortName') => (unit ? unitLabel(unit, field) : ''),
      saveNew: async (input, photos) => {
        try {
          const id = await createTransaction(input, photos)
          await holdStorage()
          return id
        } catch (error) {
          return fail(error, t('notify.saveFail'))
        }
      },
      saveEdit: async (id, input, add, removeIds) => {
        try {
          await updateTransaction(id, input, add, removeIds)
          await holdStorage()
        } catch (error) {
          fail(error, t('notify.editFail'))
        }
      },
      removeTx: async (id) => {
        try { await deleteTransaction(id) } catch (error) { fail(error, t('notify.deleteFail')) }
      },
      attachPhoto: async (txId, blob) => {
        try {
          await addPhotoToTransaction(txId, blob)
          await holdStorage()
        } catch (error) {
          fail(error, t('notify.photoFail'))
        }
      },
      loadExamples: async () => {
        try {
          const count = await loadDemo()
          await holdStorage()
          notify(t('demo.ready', { count }))
        } catch (error) {
          fail(error, t('demo.fail'))
        }
      },
      wipe: async () => {
        try {
          await clearTransactions()
          notify(t('notify.wiped'))
        } catch (error) {
          fail(error, t('notify.wipeFail'))
        }
      },
    }
  }, [accounts, budgets, categories, fail, fixedExpenses, installEvent, lang, notify, period, ready, rules, setSide, setTheme, settings, side, sources, theme, toast, transactions, unitFilter, units])

  if (bootError) {
    return <div className="splash"><div><BrandSplash /><p className="muted">{bootError}</p></div></div>
  }
  if (!value) return <div className="splash"><div><BrandSplash /><p className="muted">{t('app.opening')}</p></div></div>
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance(): FinanceValue {
  const value = useContext(FinanceContext)
  if (!value) throw new Error(t('app.notReady'))
  return value
}

export function usePhotos(txId: string | null): PhotoRecord[] | undefined {
  return useLiveQuery(async () => {
    if (!txId) return []
    const rows = await db.photos.where('txId').equals(txId).toArray()
    return rows.sort((a, b) => a.createdAt - b.createdAt)
  }, [txId])
}
