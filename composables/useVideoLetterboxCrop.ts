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
/** A merged interview is `[question][answer][question][answer]…` and only the
 *  phone-recorded answers carry padding, so how much of the frame is picture
 *  changes *during* the file — one reading cannot describe it. The crop
 *  re-reads the frame on screen at this interval while it plays. Short on
 *  purpose: what reads as a flicker is the crop lagging the cut, so the
 *  correction has to land within a frame or two of it. ~12 scans a second of a
 *  128x72 canvas, on the one card that is playing. */
const SCAN_INTERVAL_MS = 80
/** How far two readings may differ, as a fraction of the frame, and still
 *  count as the same geometry. Wider than the sampling grid (1/128), so the
 *  crop does not chase a bar that moved by one sample cell. */
const BOX_TOLERANCE = 0.03
/** Distinct geometries remembered per file before new ones stop being kept. */
const CONFIRMED_CAP = 4
/** Where the crop window centres on content taller than the card. A square
 *  card shows 56% of a 9:16 answer's height, so this picks *which* 56%.
 *  Measured on real answers (2026-08-26): people hold the phone low and the
 *  face lands on the middle of the frame — hair around row 0.26, chin around
 *  row 0.68 — so the 0.38 this started at framed the ceiling and cut the chin.
 *  Centred keeps the whole face for both samples with room to spare. */
const HEAD_ANCHOR = 0.5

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

/** Same padding, allowing for the sampling grid and for the encoder rounding a
 *  bar edge differently from one frame to the next. */
const sameBox = (a: ContentBox, b: ContentBox) =>
  Math.abs(a.width - b.width) <= BOX_TOLERANCE && Math.abs(a.height - b.height) <= BOX_TOLERANCE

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
  /** A geometry seen once, held back until a second frame agrees with it. */
  let pending: ContentBox | null = null
  /** Geometries this file has already proved it uses. A merged interview only
   *  ever has two — full frame and the padded answer — so once one of them is
   *  confirmed, seeing it again is a cut back to a segment we know rather than
   *  a misread, and it can be applied on the first frame that shows it. */
  let confirmed: ContentBox[] = []
  let lastScanAt = 0
  /** The canvas is tainted for the life of this element — nothing to retry. */
  const unreadable = ref<boolean>(false)

  // Must be bound *before* `src` in the template — the attribute only affects
  // a load that has not started yet.
  const crossOrigin = computed(() => (src.value && !corsBlocked.value ? 'anonymous' : undefined))

  watch(
    src,
    () => {
      corsBlocked.value = false
      unreadable.value = false
      pending = null
      confirmed = []
      lastScanAt = 0
      const cached = src.value ? measuredBoxes.get(src.value) : undefined
      content.value = cached ?? null
    },
    { immediate: true },
  )

  const apply = (box: ContentBox) => {
    content.value = box
    pending = null
    // Two per file in practice; the cap is only there so a pathological file
    // cannot grow the list frame after frame.
    if (confirmed.length < CONFIRMED_CAP && !confirmed.some(seen => sameBox(box, seen))) confirmed.push(box)
  }

  /**
   * Call whenever the frame on screen may have changed — `loadeddata` and
   * `seeked` for the idle thumbnail, `timeupdate` while it plays. Reading only
   * the thumbnail is not enough: every merged interview opens on a full-frame
   * question segment, so a single reading there truthfully reports "no
   * padding" and would leave the padded answers behind it uncropped.
   */
  const measureFrame = () => {
    const el = video.value
    const url = src.value
    if (unreadable.value || !el || !url) return
    if (el.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    if (!el.videoWidth || !el.videoHeight) return
    const now = performance.now()
    if (now - lastScanAt < SCAN_INTERVAL_MS) return
    lastScanAt = now

    const reading = readContentBox(el)
    // A frame that decodes entirely black (a fade, a camera still opening)
    // teaches us nothing — keep whatever the crop already stands on.
    if (reading.status === 'blank') return
    if (reading.status === 'unreadable') {
      unreadable.value = true
      return
    }

    const box = reading.box
    if (!content.value) {
      // The thumbnail's own geometry, and the one a remount should get back.
      remember(url, box)
      apply(box)
      return
    }
    if (sameBox(box, content.value)) {
      pending = null
      return
    }
    // A segment this file has shown before: switch at once, so from the second
    // answer on, the crop changes on the same frame as the cut instead of
    // trailing it — which is what the change reads as when it trails.
    if (confirmed.some(seen => sameBox(box, seen))) {
      apply(box)
      return
    }
    // A geometry never seen in this file: either it just cut to a new kind of
    // segment or this is one odd frame. A second frame has to agree before the
    // crop moves, so a single misread can never zoom a whole answer.
    if (pending && sameBox(box, pending)) apply(box)
    else pending = box
  }

  /**
   * Whether the failed load was ours to blame. Returns true once per source
   * after dropping CORS mode and reloading, so a host without the header costs
   * the zoom rather than the video; the caller should treat that as handled.
   */
  const retryWithoutCors = async () => {
    if (!crossOrigin.value) return false
    corsBlocked.value = true
    // Without the header the canvas is tainted, so there is nothing left to
    // measure — the reload is only about getting the video to play at all.
    unreadable.value = true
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

  /**
   * Whether the crop question is answered for the frame on screen — a box was
   * measured, or the pixels turned out to be unreachable. The player holds the
   * element hidden until then, so a card's first paint is already framed
   * instead of popping from the whole padded frame to the crop.
   */
  const hasVerdict = computed(() => content.value !== null || unreadable.value)

  return { crossOrigin, cropStyle, measureFrame, retryWithoutCors, hasVerdict }
}
