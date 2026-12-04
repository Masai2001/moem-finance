import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { db } from './lib/db.ts'
import { detectLanguage, getActiveLocale, LANG_STORAGE, setActiveLocale, t, type Lang } from './lib/i18n.ts'

interface I18nValue {
  lang: Lang
  setLang: (lang: Lang) => void
  needsChoice: boolean
}

const I18nContext = createContext<I18nValue | null>(null)

function storedLanguage(): Lang | null {
  try {
    const value = localStorage.getItem(LANG_STORAGE)
    if (value === 'en' || value === 'es') return value
  } catch {
    return null
  }
  return null
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const initial = storedLanguage() ?? detectLanguage()
    setActiveLocale(initial)
    return initial
  })
  const [needsChoice, setNeedsChoice] = useState(() => storedLanguage() == null)

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'es'
    document.title = 'MOEM Finance'
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setActiveLocale(next)
    setLangState(next)
    setNeedsChoice(false)
    try { localStorage.setItem(LANG_STORAGE, next) } catch { /* private mode */ }
    void db.settings.put({ key: 'lang', value: next }).catch(() => undefined)
  }, [])

  return <I18nContext.Provider value={{ lang, setLang, needsChoice }}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error(t('app.notReady'))
  return value
}

export function useLocaleCode(): Lang {
  return useI18n().lang || getActiveLocale()
}
