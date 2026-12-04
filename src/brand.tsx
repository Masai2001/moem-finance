import { useId } from 'react'
import { markMarkup } from './coin.ts'

export function BrandMark({ size = 36 }: { size?: number }) {
  const clipId = `moem${useId().replace(/:/g, '')}`
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" aria-hidden="true" dangerouslySetInnerHTML={{ __html: markMarkup(clipId, false) }} />
  )
}

export function BrandLockup({ size = 34 }: { size?: number }) {
  return (
    <div className="brand-lockup">
      <BrandMark size={size} />
      <span className="brand-words">
        <span>MOEM</span>
        <span>FINANCE</span>
      </span>
    </div>
  )
}

export function BrandSplash() {
  return (
    <div className="brand-splash">
      <BrandMark size={120} />
      <div className="brand-words brand-words-lg">
        <span>MOEM</span>
        <span>FINANCE</span>
      </div>
      <p className="brand-tag">Track. Grow. Pro.</p>
    </div>
  )
}
