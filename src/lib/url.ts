export function publicUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const normalized = base.endsWith('/') ? base : `${base}/`
  const clean = path.replace(/^\//, '')
  return new URL(clean, `${window.location.origin}${normalized}`).toString()
}
