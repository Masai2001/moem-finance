export const BRAND_GREEN = '#2EB84B'
export const BRAND_INK = '#0A0A0A'

const SHAPE = 'M110 700 C 520 700 840 500 914 130 L 910 880 L 110 880 Z'
const SLIT = 'M -200 700 L 110 700 C 520 700 840 500 914 130 L 960 -150'

export function markMarkup(clipId: string, plate = false): string {
  return `
    ${plate ? `<rect width="1024" height="1024" fill="${BRAND_INK}"/>` : ''}
    <clipPath id="${clipId}"><path d="${SHAPE}"/></clipPath>
    <path d="${SHAPE}" fill="${BRAND_GREEN}"/>
    <g clip-path="url(#${clipId})"><path d="${SLIT}" transform="translate(-40,190)" fill="none" stroke="${BRAND_INK}" stroke-width="48"/></g>
  `
}

export function markSvg(options: { size: number; scale?: number }): string {
  const scale = options.scale ?? 1
  const inner = scale === 1
    ? markMarkup('c3', true)
    : `<rect width="1024" height="1024" fill="${BRAND_INK}"/><g transform="translate(512 512) scale(${scale}) translate(-512 -512)">${markMarkup('c3', false)}</g>`
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${options.size}" height="${options.size}" viewBox="0 0 1024 1024">
  ${inner}
</svg>`
}

export function exactMarkSvg(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#0A0A0A"/><clipPath id="c3"><path d="${SHAPE}"/></clipPath><path d="${SHAPE}" fill="#2EB84B"/><g clip-path="url(#c3)"><path d="${SLIT}" transform="translate(-40,190)" fill="none" stroke="#0A0A0A" stroke-width="48"/></g></svg>
`
}
