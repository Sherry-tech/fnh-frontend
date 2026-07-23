import type { Ref } from 'vue'

// Makes our S3 videos playable on iPhone. Two separate defects reach the same
// symptom — a video that never starts:
//
//   1. The backend declares H.264 Level 6.2 on 640x360 content. iOS caps at
//      High Profile Level 5.2 and refuses on the declared level alone.
//      See `utils/mp4AvcLevel.ts`.
//   2. The merge writes `moov` after `mdat` (no `-movflags +faststart`), which
//      iOS will not play progressively.
//
// Both are cured by downloading the file, rewriting the level bytes, and
// handing the element a blob: a blob URL is fully buffered, so moov placement
// stops mattering. Non-iOS platforms are never touched — they play these files
// as-is today and downloading whole videos on them would be a pure regression.

const PROBE_CHUNK = 1024
const MAX_PROBE_HOPS = 4

export const useIosVideoRepair = (
  src: Ref<string | undefined>,
  options: {
    /**
     * Fired when *another* player takes the single blob slot and ours is torn
     * out from under a still-mounted element. The owner must drop back to its
     * idle poster state — leaving the element pointed at the original URL
     * would re-run the very failure we repaired.
     */
    onEvicted?: () => void
  } = {},
) => {
  const blobUrl = ref<string>('')
  const isRepairing = ref<boolean>(false)
  const playSrc = computed(() => blobUrl.value || src.value)

  // Keyed by URL so a src swap (CM dropdown: Question N -> Full interview)
  // re-evaluates instead of inheriting the previous file's verdict.
  let repairedFor = ''
  let probedFor = ''

  const releaseBlob = () => {
    if (!blobUrl.value) return
    URL.revokeObjectURL(blobUrl.value)
    blobUrl.value = ''
  }

  // What the single-blob registry calls. Distinct from our own teardown: being
  // evicted has to reset the verdict too, so tapping play again re-repairs.
  //
  // Unreachable off iOS, and that is load-bearing rather than incidental: the
  // only `claimActiveBlob` call lives inside `repairNow`, behind its `isIos()`
  // guard, so a non-iOS player never becomes the registry's active holder and
  // therefore never gets evicted. `onEvicted` resets component state, so this
  // invariant is what keeps other platforms byte-identical to the old code.
  const evict = () => {
    const had = !!blobUrl.value
    releaseBlob()
    repairedFor = ''
    probedFor = ''
    if (had) options.onEvicted?.()
  }

  const teardown = () => {
    disownActiveBlob(evict)
    releaseBlob()
  }

  watch(src, () => {
    teardown()
    repairedFor = ''
    probedFor = ''
  })

  onScopeDispose(teardown)

  const fetchRange = async (url: string, start: number, end: number) => {
    const response = await fetch(url, {
      mode: 'cors',
      credentials: 'omit',
      headers: { Range: `bytes=${start}-${end}` },
    })
    // 200 means the host ignored Range and is streaming the whole file at us —
    // abandon rather than pull 20 MB for what is meant to be a probe.
    if (response.status !== 206) return null
    return await response.arrayBuffer()
  }

  /**
   * Pulls just the `moov` box. Our files are `ftyp / free / mdat / moov`, so
   * the first 1 KB yields three box headers and points past the mdat straight
   * at the moov — two small requests, no matter how large the file.
   */
  const fetchMoov = async (url: string) => {
    let offset = 0
    for (let hop = 0; hop < MAX_PROBE_HOPS; hop++) {
      const chunk = await fetchRange(url, offset, offset + PROBE_CHUNK - 1)
      if (!chunk) return null
      const found = locateMoov(new DataView(chunk), offset)
      if (!found) return null
      if ('size' in found) {
        const relative = found.start - offset
        if (relative >= 0 && relative + found.size <= chunk.byteLength) {
          return chunk.slice(relative, relative + found.size)
        }
        return await fetchRange(url, found.start, found.start + found.size - 1)
      }
      if (found.next <= offset) return null
      offset = found.next
    }
    return null
  }

  /**
   * Downloads the file, rewrites any over-stated level, plays from memory.
   * Used both as the deliberate outcome of a probe and as the last-resort
   * fallback when the element errors or silently stalls.
   */
  const repairNow = async () => {
    const url = src.value
    // Guarded here as well as at every call site: this is the only function
    // that can put a blob on the element, so keeping the check inside makes
    // "non-iOS is never touched" true by construction, not by convention.
    if (!isIos() || !url || isRepairing.value || repairedFor === url) return false
    isRepairing.value = true
    try {
      const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
      if (!response.ok) throw new Error(`GET ${response.status}`)
      const file = await response.arrayBuffer()
      repairAvcLevel(file) // no-op when the level was already sane
      if (src.value !== url) return false // user moved on mid-download
      claimActiveBlob(evict)
      blobUrl.value = URL.createObjectURL(new Blob([file], { type: 'video/mp4' }))
      repairedFor = url
      return true
    } catch (e) {
      // Leave the streaming src in place: worst case the user sees exactly the
      // failure they would have seen without the fallback.
      console.error('[useIosVideoRepair] repair failed', e)
      return false
    } finally {
      isRepairing.value = false
    }
  }

  /**
   * Cheap up-front check, safe to fire alongside a streaming play(): reads the
   * moov and only downloads when the file actually declares something iOS
   * refuses. Well-formed videos stream as normal and pay two small requests.
   */
  const ensurePlayable = async () => {
    const url = src.value
    if (!isIos() || !url || probedFor === url || repairedFor === url) return false
    probedFor = url
    try {
      const moov = await fetchMoov(url)
      if (!moov) return false
      const configs = avcConfigsInMoov(moov)
      if (!configs.length) return false
      // The declared-level test is the authority — iOS caps at 5.2 and we have
      // measured 6.2 in production files. canPlayType is only a second opinion
      // for anything else the device dislikes; it is not trusted to catch the
      // level on its own.
      const probe = document.createElement('video')
      const rejected =
        declaresUnplayableLevel(configs) ||
        configs.some(config => probe.canPlayType(`video/mp4; codecs="${config.codec}"`) === '')
      if (!rejected) return false
      return await repairNow()
    } catch (e) {
      console.error('[useIosVideoRepair] probe failed', e)
      return false
    }
  }

  return { playSrc, isRepairing, ensurePlayable, repairNow }
}
