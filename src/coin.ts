export const BRAND_GREEN = '#2EB84B'
export const BRAND_BLACK = '#000000'

export function coinMarkup(): string {
  return `
    <g fill="none" stroke="${BRAND_GREEN}" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="32" cy="32" r="25.2" stroke-width="1.7"/>
      <circle cx="32" cy="32" r="19.6" stroke-width="1.15"/>
      <path d="M18.2 42.6 L27.2 30.6 L33.1 35.5 L46.4 18.9" stroke-width="2.15"/>
      <path d="M37.2 19.2 H46.2 V28.2" stroke-width="2.15"/>
    </g>
  `
}

export function coinSvg(options: { size: number; scale?: number; background?: string }): string {
  const scale = options.scale ?? 1
  const background = options.background ?? BRAND_BLACK
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${options.size}" height="${options.size}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${background}"/>
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${coinMarkup()}</g>
</svg>`
}
