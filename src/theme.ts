import type { ThemeMode } from './lib/types.ts'
import { db } from './lib/db.ts'

const THEME_KEY = 'moem-finance-theme'

export function readTheme(): ThemeMode {
  const value = localStorage.getItem(THEME_KEY) ?? localStorage.getItem('caja-theme')
  if (value === 'light' || value === 'dark' || value === 'system') {
    localStorage.setItem(THEME_KEY, value)
    localStorage.removeItem('caja-theme')
    return value
  }
  return 'system'
}

export function applyTheme(mode: ThemeMode): void {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#10130f' : '#e7e2d8')
  localStorage.setItem(THEME_KEY, mode)
  localStorage.removeItem('caja-theme')
  void db.settings.put({ key: 'theme', value: mode }).catch(() => undefined)
}

export function isStandalone(): boolean {
  const ios = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || ios.standalone === true
}
