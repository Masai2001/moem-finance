import { chromium } from 'playwright'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { exactMarkSvg, markSvg } from '../src/coin.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = resolve(root, 'public')

const files = [
  ['icon-192-v3.png', markSvg({ size: 192 })],
  ['icon-512-v3.png', markSvg({ size: 512 })],
  ['icon-maskable-512-v3.png', markSvg({ size: 512, scale: 0.8 })],
  ['apple-touch-icon-v3.png', markSvg({ size: 180 })],
]

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })
await mkdir(publicDir, { recursive: true })

for (const [name, svg] of files) {
  const size = Number(svg.match(/width="(\d+)"/)?.[1])
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<!doctype html><style>html,body{margin:0;background:#000}</style>${svg.replace('<?xml version="1.0" encoding="UTF-8"?>', '')}`)
  const png = await page.screenshot({ type: 'png', omitBackground: false, clip: { x: 0, y: 0, width: size, height: size } })
  await writeFile(resolve(publicDir, name), png)
  console.log(name, png.length)
}

await writeFile(resolve(publicDir, 'favicon-v3.svg'), exactMarkSvg())
await browser.close()

for (const old of [
  'pwa-192.png', 'pwa-512.png', 'pwa-maskable-512.png', 'apple-touch-icon.png', 'favicon.svg',
  'favicon-v2.svg', 'favicon-32-v2.png', 'apple-touch-icon-v2.png',
  'icon-192-v2.png', 'icon-512-v2.png', 'icon-maskable-512-v2.png',
]) {
  await rm(resolve(publicDir, old), { force: true })
}
