import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'analysis' }
  | { name: 'budgets' }
  | { name: 'settings' }
  | { name: 'new' }
  | { name: 'quick'; type: 'gasto' | 'ingreso' }
  | { name: 'sources' }
  | { name: 'fixed' }
  | { name: 'edit'; id: string }
  | { name: 'detail'; id: string }
  | { name: 'rules' }
  | { name: 'units' }
  | { name: 'backup' }
  | { name: 'report' }

export function parseHash(hash: string): Route {
  const path = (hash.replace(/^#/, '') || '/').split('?')[0]
  if (path === '/' || path === '') return { name: 'home' }
  if (path === '/analisis') return { name: 'analysis' }
  if (path === '/presupuesto') return { name: 'budgets' }
  if (path === '/ajustes') return { name: 'settings' }
  if (path === '/nuevo') return { name: 'new' }
  if (path === '/rapido/gasto') return { name: 'quick', type: 'gasto' }
  if (path === '/rapido/ingreso') return { name: 'quick', type: 'ingreso' }
  if (path === '/fuentes') return { name: 'sources' }
  if (path === '/fijos') return { name: 'fixed' }
  if (path === '/reglas') return { name: 'rules' }
  if (path === '/unidades') return { name: 'units' }
  if (path === '/respaldo') return { name: 'backup' }
  if (path === '/informe') return { name: 'report' }
  const edit = /^\/editar\/([^/]+)$/.exec(path)
  if (edit) return { name: 'edit', id: decodeURIComponent(edit[1]) }
  const detail = /^\/m\/([^/]+)$/.exec(path)
  if (detail) return { name: 'detail', id: decodeURIComponent(detail[1]) }
  return { name: 'home' }
}

export function go(path: string, replace = false): void {
  const next = `#${path}`
  if (location.hash === next) {
    window.scrollTo(0, 0)
    return
  }
  if (replace) location.replace(next)
  else location.hash = path
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const id = 'id' in route ? route.id : ''
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.name, id])
  return route
}
