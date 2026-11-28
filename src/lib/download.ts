export type Delivery =
  | { kind: 'shared' }
  | { kind: 'link'; url: string; filename: string }

export async function deliverFile(blob: Blob, filename: string, mime: string): Promise<Delivery> {
  const file = new File([blob], filename, { type: mime })
  const canShare = navigator.canShare?.({ files: [file] })
  if (canShare && navigator.share) {
    try {
      await navigator.share({ files: [file], title: filename })
      return { kind: 'shared' }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return { kind: 'shared' }
    }
  }
  return { kind: 'link', url: URL.createObjectURL(blob), filename }
}
