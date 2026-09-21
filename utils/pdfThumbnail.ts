import * as PDFJS from 'pdfjs-dist'
import PDFWorker from 'pdfjs-dist/legacy/build/pdf.worker.min?url'

PDFJS.GlobalWorkerOptions.workerSrc = PDFWorker

const THUMBNAIL_WIDTH = 480
const MAX_CONCURRENT_RENDERS = 2
const RETRY_FAILED_AFTER_MS = 60_000

// Rendered thumbnails (data URLs) keyed by PDF url. Kept for the whole session so a
// component that re-mounts (chat refresh, switching conversations) shows the image
// instantly instead of downloading and rendering the PDF again.
const thumbnails = new Map<string, string>()
const pending = new Map<string, Promise<string>>()

let activeRenders = 0
const renderQueue: (() => void)[] = []

const withRenderSlot = async <T>(job: () => Promise<T>): Promise<T> => {
  if (activeRenders >= MAX_CONCURRENT_RENDERS) {
    await new Promise<void>(resolve => renderQueue.push(resolve))
  }
  activeRenders++
  try {
    return await job()
  } finally {
    activeRenders--
    renderQueue.shift()?.()
  }
}

const renderFirstPage = async (url: string) => {
  // Download the bytes ourselves: `no-store` skips any cached copy of the file that was saved
  // without CORS headers, which would otherwise make the cross-origin read fail
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Failed to load PDF (${response.status})`)
  const data = new Uint8Array(await response.arrayBuffer())

  const loadingTask = PDFJS.getDocument({ data })
  try {
    const pdf = await loadingTask.promise
    const page = await pdf.getPage(1)
    const viewport = page.getViewport({ scale: THUMBNAIL_WIDTH / page.getViewport({ scale: 1 }).width })

    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    await page.render({ canvas, viewport }).promise

    return canvas.toDataURL('image/png')
  } finally {
    await loadingTask.destroy()
  }
}

export const getCachedPdfThumbnail = (url: string) => thumbnails.get(url) || null

// Data URL of the PDF's first page. Concurrent calls for the same url share one render.
export const getPdfThumbnail = (url: string) => {
  const cached = thumbnails.get(url)
  if (cached) return Promise.resolve(cached)

  const inFlight = pending.get(url)
  if (inFlight) return inFlight

  const isCurrent = () => pending.get(url) === promise // false once forgotten
  const promise: Promise<string> = withRenderSlot(() => renderFirstPage(url))
    .then(dataUrl => {
      if (isCurrent()) {
        thumbnails.set(url, dataUrl)
        pending.delete(url)
      }
      return dataUrl
    })
    .catch(error => {
      // keep the failure for a while so every chat refresh doesn't re-download a broken file
      setTimeout(() => isCurrent() && pending.delete(url), RETRY_FAILED_AFTER_MS)
      throw error
    })
  pending.set(url, promise)
  return promise
}

// Drop a thumbnail that is no longer needed (e.g. a revoked object URL from the composer)
export const forgetPdfThumbnail = (url: string) => {
  thumbnails.delete(url)
  pending.delete(url)
}
