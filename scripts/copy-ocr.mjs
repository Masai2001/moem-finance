import { copyFile, mkdir, access, constants } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pipeline } from 'node:stream/promises'
import { Readable } from 'node:stream'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const tessDir = join(root, 'public', 'tesseract')
const dataDir = join(root, 'public', 'tessdata')

const cores = [
  'tesseract-core-lstm.wasm.js',
  'tesseract-core-simd-lstm.wasm.js',
  'tesseract-core-relaxedsimd-lstm.wasm.js',
]

async function exists(path) {
  try {
    await access(path, constants.F_OK)
    return true
  } catch {
    return false
  }
}

async function download(url, dest) {
  if (await exists(dest)) return
  const res = await fetch(url)
  if (!res.ok || !res.body) throw new Error(`No pude descargar ${url} (${res.status})`)
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest))
}

await mkdir(tessDir, { recursive: true })
await mkdir(dataDir, { recursive: true })

await copyFile(join(root, 'node_modules', 'tesseract.js', 'dist', 'worker.min.js'), join(tessDir, 'worker.min.js'))

for (const name of cores) {
  await copyFile(join(root, 'node_modules', 'tesseract.js-core', name), join(tessDir, name))
}

await download(
  'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  join(dataDir, 'eng.traineddata.gz'),
)

console.log('OCR listo en public/tesseract y public/tessdata')
