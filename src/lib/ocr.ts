import { parseReceiptText, type OcrResult } from './ocrParse.ts'
import { todayISO } from './dates.ts'
import { publicUrl } from './url.ts'

interface OcrWorker {
  setParameters: (params: Record<string, string>) => Promise<unknown>
  recognize: (image: Blob) => Promise<{ data: { text: string } }>
}

interface TesseractModule {
  createWorker: (
    langs: string,
    oem: number,
    options: {
      workerPath: string
      corePath: string
      langPath: string
      logger: (message: { status: string; progress: number }) => void
    },
  ) => Promise<OcrWorker>
}

let workerPromise: Promise<OcrWorker> | null = null
let sink: (status: string, progress: number) => void = () => {}

async function getWorker(): Promise<OcrWorker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const imported = await import('tesseract.js')
      const mod = imported as unknown as TesseractModule & { default?: TesseractModule }
      const createWorker = mod.createWorker ?? mod.default?.createWorker
      if (!createWorker) throw new Error('lector')
      const worker = await createWorker('eng', 1, {
        workerPath: publicUrl('tesseract/worker.min.js'),
        corePath: publicUrl('tesseract'),
        langPath: publicUrl('tessdata'),
        logger: (message) => sink(message.status, message.progress ?? 0),
      })
      try {
        await worker.setParameters({ user_defined_dpi: '150' })
      } catch {
        // El lector igual funciona sin DPI.
      }
      return worker
    })().catch((error: unknown) => {
      workerPromise = null
      throw error
    })
  }
  return workerPromise
}

export function ocrStatusLabel(status: string, progress: number): string {
  if (/load|download|fetch|core|lang/i.test(status)) return 'Preparando lectura…'
  if (status === 'recognizing text') return `Leyendo comprobante… ${Math.round(progress * 100)}%`
  return 'Leyendo comprobante…'
}

export async function readReceipt(blob: Blob, onStatus: (message: string) => void): Promise<OcrResult & { raw: string }> {
  sink = (status, progress) => onStatus(ocrStatusLabel(status, progress))
  onStatus('Leyendo comprobante…')
  const worker = await getWorker()
  const result = await worker.recognize(blob)
  const raw = result.data.text ?? ''
  return { ...parseReceiptText(raw, todayISO()), raw }
}
