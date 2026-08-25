import type { CSSProperties, Ref } from 'vue'

/**
 * Interview videos reach the candidate cards padded. The backend merges every
 * answer onto one fixed 640x360 canvas, so an answer recorded on a phone
 * arrives with black pillarbox bars burned into the pixels — and a square card
 * that fits the whole padded frame then leaves the face a few dozen pixels
 * wide (`Domains/Video Interview.md`, merge output measured 2026-07-23).
 *
 * This measures where the padding ends on a real decoded frame and reports the
 * zoom that makes the inner region fill the card, so nothing has to be assumed
 * about how much padding a given file carries: an answer recorded on a laptop
 * already fills its frame, measures no bars, and is left at plain `cover`
 * instead of being zoomed into its own middle.
 *
 * Reading pixels back off the canvas needs the file to be CORS-readable.
 * CloudFront returns `access-control-allow-origin: *` on the video
 * distributions (verified 2026-07-23), but a host that did not would taint the
 * canvas or refuse the load outright, so both are handled and simply cost the
 * zoom, never playback.
 */

/** Longest side of the frame we sample. At 128px a 640x360 frame costs ~28k
 *  pixels to scan and still resolves a bar to under 1% of the width. */
const SAMPLE_EDGE = 128
/** Per-channel value below which a pixel counts as padding. The pad filter
 *  writes pure black; the allowance is for what the encoder does to it. */
const DARK_LEVEL = 24
/** A margin thinner than this is a dark edge in the shot, not padding. */
const MIN_BAR = 0.02
/** Past this we are reading a dark scene rather than padding — a night-lit
 *  full-frame answer must not be zoomed into its own middle. */
const MAX_BAR = 0.45
/** Padding is centred by construction, so lopsided margins mean we measured
 *  the scene and not the canvas it was padded onto. */
const BAR_SYMMETRY = 0.03
/** A frame that decodes entirely black (a fade-in, a camera still opening)
 *  teaches us nothing; later frames get a turn, but not indefinitely. Enough
 *  for the distinct frames the player offers: first decode, poster seek, the
 *  start of playback, and a resume after a pause. */
const MAX_ATTEMPTS = 4
/** Where the crop window centres on content taller than the card. Faces sit
 *  above the middle of a portrait recording, so a centred crop takes the top
 *  of the head off. */
const HEAD_ANCHOR = 0.38

type ContentBox = {
  /** Intrinsic frame size the box was measured against. */
  frameWidth: number
  frameHeight: number
  /** Padding-free region, as a fraction of the frame, centred within it. */
  width: number
  height: number
}

/** Keyed by url: a card that remounts (list re-sort, dropdown switched back)
 *  reuses the verdict instead of decoding another frame. */
const measuredBoxes = new Map<string, ContentBox>()
const MEASURED_CAP = 300

const remember = (url: string, box: ContentBox) => {
  if (measuredBoxes.size >= MEASURED_CAP) {
    const oldest = measuredBoxes.keys().next().value
    if (oldest) measuredBoxes.delete(oldest)
  }
  measuredBoxes.set(url, box)
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/**
 * How wide the padding is on one axis, or 0 for "that is the shot, not
 * padding". Reported one sample cell wider than measured: the sample averages
 * several source pixels per cell, so the cell straddling the edge of the
 * padding comes back lit and counts as content. Measured on a real merge, that
 * left a ~7px black sliver down each side of the card; conceding a cell costs
 * ~1% of the answer's width instead.
 */
const paddingWidth = (start: number, end: number, cell: number) => {
  const bar = Math.min(start, end)
  if (bar < MIN_BAR) return 0
  if (Math.max(start, end) > MAX_BAR) return 0
  if (Math.abs(start - end) > BAR_SYMMETRY) return 0
  return bar + cell
}

type Reading =
  | { status: 'measured'; box: ContentBox }
  /** Nothing to learn from this frame — a later one may do better. */
  | { status: 'blank' }
  /** The pixels are out of reach for good; stop trying. */
  | { status: 'unreadable' }

const readContentBox = (video: HTMLVideoElement): Reading => {
  const { videoWidth: vw, videoHeight: vh } = video
  const scale = SAMPLE_EDGE / Math.max(vw, vh)
  const w = Math.max(1, Math.round(vw * scale))
  const h = Math.max(1, Math.round(vh * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return { status: 'unreadable' }

  let pixels: Uint8ClampedArray
  try {
    ctx.drawImage(video, 0, 0, w, h)
    pixels = ctx.getImageData(0, 0, w, h).data
  } catch {
    // Served without a CORS header, so the canvas is tainted and stays that
    // way for this element. Nothing to retry.
    return { status: 'unreadable' }
  }

  const isLit = (x: number, y: number) => {
    const i = (y * w + x) * 4
    return pixels[i]! > DARK_LEVEL || pixels[i + 1]! > DARK_LEVEL || pixels[i + 2]! > DARK_LEVEL
  }
  // A padded column is black for its whole height, so one lit pixel is enough
  // to call a column content — which keeps a dark-clothed shoulder against a
  // dark wall from reading as padding and cropping into the shot.
  const columnLit = (x: number) => {
    for (let y = 0; y < h; y++) if (isLit(x, y)) return true
    return false
  }
  const rowLit = (y: number) => {
    for (let x = 0; x < w; x++) if (isLit(x, y)) return true
    return false
  }

  let left = 0
  while (left < w && !columnLit(left)) left++
  if (left === w) return { status: 'blank' }
  let right = w - 1
  while (right > left && !columnLit(right)) right--

  let top = 0
  while (top < h && !rowLit(top)) top++
  let bottom = h - 1
  while (bottom > top && !rowLit(bottom)) bottom--

  const barX = paddingWidth(left / w, (w - 1 - right) / w, 1 / w)
  const barY = paddingWidth(top / h, (h - 1 - bottom) / h, 1 / h)

  return {
    status: 'measured',
    box: { frameWidth: vw, frameHeight: vh, width: 1 - 2 * barX, height: 1 - 2 * barY },
  }
}

export const useVideoLetterboxCrop = (
  video: Ref<HTMLVideoElement | undefined>,
  container: Ref<HTMLElement | undefined>,
  src: Ref<string | undefined>,
) => {
  const { width: boxWidth, height: boxHeight } = useElementSize(container)
  const content = ref<ContentBox | null>(null)
  const corsBlocked = ref<boolean>(false)
  let attempts = 0
  let settled = false

  // Must be bound *before* `src` in the template — the attribute only affects
  // a load that has not started yet.
  const crossOrigin = computed(() => (src.value && !corsBlocked.value ? 'anonymous' : undefined))

  watch(
    src,
    () => {
      attempts = 0
      corsBlocked.value = false
      const cached = src.value ? measuredBoxes.get(src.value) : undefined
      content.value = cached ?? null
      settled = !!cached
    },
    { immediate: true },
  )

  /** Call whenever a frame may have decoded (`loadeddata`, `seeked`). */
  const measureFrame = () => {
    const el = video.value
    const url = src.value
    if (settled || !el || !url) return
    if (el.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    if (!el.videoWidth || !el.videoHeight) return
    if (++attempts > MAX_ATTEMPTS) {
      settled = true
      return
    }

    const reading = readContentBox(el)
    if (reading.status === 'blank') return
    settled = true
    if (reading.status === 'unreadable') return
    remember(url, reading.box)
    content.value = reading.box
  }

  /**
   * Whether the failed load was ours to blame. Returns true once per source
   * after dropping CORS mode and reloading, so a host without the header costs
   * the zoom rather than the video; the caller should treat that as handled.
   */
  const retryWithoutCors = async () => {
    if (!crossOrigin.value) return false
    corsBlocked.value = true
    settled = true
    await nextTick()
    video.value?.load()
    return true
  }

  /**
   * Fills the card with the padding-free region instead of the whole padded
   * frame. Empty — i.e. the element keeps whatever its classes say — until a
   * frame has actually been measured.
   */
  const cropStyle = computed<CSSProperties>(() => {
    const box = content.value
    const cardWidth = boxWidth.value
    const cardHeight = boxHeight.value
    if (!box || cardWidth <= 0 || cardHeight <= 0) return {}

    // What `object-fit: cover` does on its own: the frame is drawn at this
    // scale, centred, and clipped to the element.
    const fit = Math.max(cardWidth / box.frameWidth, cardHeight / box.frameHeight)
    const contentWidth = fit * box.frameWidth * box.width
    const contentHeight = fit * box.frameHeight * box.height
    // Grow until the padding is off both edges. Never below 1: cover already
    // fills the card, so an unpadded frame comes out exactly as it is today.
    const zoom = Math.max(cardWidth / contentWidth, cardHeight / contentHeight, 1)

    // Slide the crop window up over the face, as far as the content allows.
    const visible = Math.min(1, cardHeight / (zoom * contentHeight))
    const anchor = clamp(HEAD_ANCHOR, visible / 2, 1 - visible / 2)
    const shift = zoom * contentHeight * (0.5 - anchor)

    return {
      objectFit: 'cover',
      transform: `translateY(${shift.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
    }
  })

  return { crossOrigin, cropStyle, measureFrame, retryWithoutCors }
}
