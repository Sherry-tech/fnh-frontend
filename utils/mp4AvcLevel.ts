// iOS/Safari decode H.264 up to High Profile **Level 5.2**. Our backend writes
// `level_idc = 62` (Level 6.2 — the 8K/120fps tier) into 640x360 clips, in both
// the `avcC` box and the SPS it carries. Safari rejects on the *declared* level
// before it inspects a single frame, so the file is unplayable on iPhone while
// Chrome's software decoder ignores the label and plays it fine.
//
// The content is well inside Level 3.0, so rewriting the two declared bytes is
// safe: nothing about the bitstream changes, only the capability claim. There
// is no checksum over these bytes, and no syntax after `level_idc` depends on
// its value.
//
// This is a client-side repair for files already sitting in S3. New uploads
// should be fixed at the encoder (drop the explicit `-level`, add
// `-movflags +faststart`); this module can go away once nothing broken remains.

export const MAX_IOS_AVC_LEVEL = 0x34 // 5.2 — the highest iOS will accept
export const SAFE_AVC_LEVEL = 0x28 // 4.0 — ample headroom for anything we serve

export type AvcConfig = {
  /** Absolute offset of the AVCLevelIndication byte in the moov buffer. */
  levelOffset: number
  /** Absolute offsets of every `level_idc` byte in the carried SPS NALs. */
  spsLevelOffsets: number[]
  profile: number
  compat: number
  level: number
  /** RFC 6381 codec string, e.g. `avc1.64003e` — feed straight to canPlayType. */
  codec: string
}

type MoovLocation = { start: number; size: number }
type MoovSearch = MoovLocation | { next: number } | null

const fourcc = (view: DataView, off: number) =>
  String.fromCharCode(view.getUint8(off), view.getUint8(off + 1), view.getUint8(off + 2), view.getUint8(off + 3))

const hex2 = (n: number) => n.toString(16).padStart(2, '0')

const codecString = (profile: number, compat: number, level: number) =>
  `avc1.${hex2(profile)}${hex2(compat)}${hex2(level)}`

/**
 * Walks the top-level box list looking for `moov`.
 *
 * The buffer is usually a small Range slice rather than the whole file, so a
 * miss is not a failure: `{ next }` says "no moov yet, resume the walk at this
 * absolute offset". Our files are `ftyp / free / mdat / moov`, so the first
 * probe reads three headers and points straight at the moov past the mdat.
 */
export const locateMoov = (view: DataView, base = 0): MoovSearch => {
  const limit = view.byteLength
  let off = 0
  while (off + 8 <= limit) {
    let size = view.getUint32(off)
    const type = fourcc(view, off + 4)
    let header = 8
    if (size === 1) {
      if (off + 16 > limit) break
      size = Number(view.getBigUint64(off + 8))
      header = 16
    }
    // size 0 means "runs to EOF" — we cannot know where the next box starts,
    // and a moov sized that way gives us no length to Range-request.
    if (size === 0) return null
    if (size < header) return null
    if (type === 'moov') return { start: base + off, size }
    off += size
  }
  return { next: base + off }
}

type Box = { type: string; dataStart: number; end: number }

const readBoxes = (view: DataView, start: number, limit: number): Box[] => {
  const boxes: Box[] = []
  let off = start
  while (off + 8 <= limit) {
    let size = view.getUint32(off)
    const type = fourcc(view, off + 4)
    let header = 8
    if (size === 1) {
      if (off + 16 > limit) break
      size = Number(view.getBigUint64(off + 8))
      header = 16
    } else if (size === 0) {
      size = limit - off
    }
    if (size < header) break
    boxes.push({ type, dataStart: off + header, end: Math.min(off + size, limit) })
    off += size
  }
  return boxes
}

/** Collects boxes reachable by a container path, e.g. ['trak','mdia','minf','stbl','stsd']. */
const collectBoxes = (view: DataView, start: number, end: number, path: string[]): Box[] => {
  const [head, ...rest] = path
  const out: Box[] = []
  for (const box of readBoxes(view, start, end)) {
    if (box.type !== head) continue
    if (!rest.length) out.push(box)
    else out.push(...collectBoxes(view, box.dataStart, box.end, rest))
  }
  return out
}

const parseAvcC = (bytes: Uint8Array, payload: number, limit: number): AvcConfig | null => {
  if (payload + 6 > limit) return null
  const profile = bytes[payload + 1]!
  const compat = bytes[payload + 2]!
  const level = bytes[payload + 3]!
  const spsLevelOffsets: number[] = []
  const count = bytes[payload + 5]! & 0x1f
  let p = payload + 6
  for (let i = 0; i < count; i++) {
    if (p + 2 > limit) break
    const len = (bytes[p]! << 8) | bytes[p + 1]!
    p += 2
    // SPS RBSP starts: nal header, profile_idc, constraint flags, level_idc.
    // An emulation-prevention byte can never land at offset 3 — it needs two
    // leading zero bytes and byte 0 is the NAL header (0x67).
    if (len >= 4 && p + len <= limit) spsLevelOffsets.push(p + 3)
    p += len
  }
  return { levelOffset: payload + 3, spsLevelOffsets, profile, compat, level, codec: codecString(profile, compat, level) }
}

/**
 * Reads every AVC decoder config in a standalone `moov` box (as returned by a
 * Range request). Sample entries are found by scanning inside `stsd` rather
 * than parsing VisualSampleEntry — stsd is a couple hundred bytes, so a literal
 * scan cannot collide with unrelated data the way scanning the whole file would.
 */
export const avcConfigsInMoov = (moov: ArrayBuffer): AvcConfig[] => {
  const view = new DataView(moov)
  const bytes = new Uint8Array(moov)
  const configs: AvcConfig[] = []
  for (const stsd of collectBoxes(view, 8, moov.byteLength, ['trak', 'mdia', 'minf', 'stbl', 'stsd'])) {
    for (let i = stsd.dataStart; i + 4 <= stsd.end; i++) {
      if (bytes[i] === 0x61 && bytes[i + 1] === 0x76 && bytes[i + 2] === 0x63 && bytes[i + 3] === 0x43) {
        const config = parseAvcC(bytes, i + 4, stsd.end)
        if (config) configs.push(config)
      }
    }
  }
  return configs
}

/** True when any track claims a level iOS will refuse. */
export const declaresUnplayableLevel = (configs: AvcConfig[]) =>
  configs.some(config => config.level > MAX_IOS_AVC_LEVEL)

/**
 * Rewrites over-stated H.264 levels in a whole-file buffer, in place.
 * Returns the number of configs changed — 0 means the file was already fine
 * (or carries no AVC track) and the bytes are untouched.
 */
export const repairAvcLevel = (file: ArrayBuffer): number => {
  const found = locateMoov(new DataView(file))
  if (!found || !('size' in found)) return 0
  const end = Math.min(found.start + found.size, file.byteLength)
  const moov = file.slice(found.start, end)
  const configs = avcConfigsInMoov(moov)
  if (!declaresUnplayableLevel(configs)) return 0

  const bytes = new Uint8Array(file)
  let patched = 0
  for (const config of configs) {
    if (config.level <= MAX_IOS_AVC_LEVEL) continue
    bytes[found.start + config.levelOffset] = SAFE_AVC_LEVEL
    for (const offset of config.spsLevelOffsets) bytes[found.start + offset] = SAFE_AVC_LEVEL
    patched++
  }
  return patched
}
