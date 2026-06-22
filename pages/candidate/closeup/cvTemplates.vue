<template>
  <BaseCard>
    <template #content>
      <div ref="clipEl" class="cv-templates-clip">
        <iframe
          ref="frameEl"
          class="cv-templates-frame"
          title="CV Templates"
          scrolling="no"
        />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
// We embed the public marketing CV page (find-hire.com/cv) and want to show only
// its "Professional resume templates" section and everything below it, hiding the
// page's own navbar + hero banner at the top.
//
// The page is a cross-origin Webflow site, so we can't read its layout or edit its
// DOM. A fixed-pixel crop of the hero is unreliable: the hero's rendered height
// shifts with the iframe's own height and resolves differently across browsers.
// So instead of guessing the hero height, we let the browser compute it for us:
//
//   1. Point the iframe at the first template card's anchor (#<id>). On load the
//      browser scrolls past the hero to that card — robust to the hero's height.
//   2. Size the iframe to the templates-region height T (".section-33" heading ->
//      page end). Because the document is taller than the iframe by exactly the
//      hero height, the browser CLAMPS that fragment scroll at the hero, landing
//      the heading at the top. The hero height cancels out of the math entirely.
//
// T is stable per Webflow breakpoint — the templates grid is max-width-capped so it
// doesn't scale within a band — and contains no vh units, so we hardcode it per band
// keyed off the real container width. Each value is the measured templates height
// minus ~70px, so the heading lands flush at the top (inside .section-33's own
// padding) rather than leaving a sliver of hero above it.
//
// Re-measure T (= document height minus the ".section-33" offset, with hero images
// loaded) if the marketing page changes; update ANCHOR if the grid is rebuilt in
// Webflow (a stale id just means the hero stops being hidden, not a hard break).

const ANCHOR = 'w-node-af1f0e5e-37d4-a329-7e33-587f8f3fcbc8-073cb9d9'
const SRC = `https://www.find-hire.com/cv#${ANCHOR}`

// portrait band grows as the viewport narrows, so interpolate between samples
const PORTRAIT: ReadonlyArray<[width: number, height: number]> = [
  [479, 18280],
  [414, 18290],
  [375, 18300],
  [320, 18330],
]

const templatesHeight = (w: number): number => {
  if (w >= 1440) return 6800 // wide desktop
  if (w >= 992) return 6160 // desktop
  if (w >= 768) return 10210 // Webflow tablet (≤991)
  if (w >= 480) return 17520 // Webflow mobile landscape (≤767)
  // Webflow mobile portrait (≤479)
  const first = PORTRAIT[0]
  const last = PORTRAIT[PORTRAIT.length - 1]
  if (w >= first[0]) return first[1]
  if (w <= last[0]) return last[1]
  for (let i = 0; i < PORTRAIT.length - 1; i++) {
    const [w1, h1] = PORTRAIT[i]
    const [w2, h2] = PORTRAIT[i + 1]
    if (w <= w1 && w >= w2) return h2 + (h1 - h2) * ((w - w2) / (w1 - w2))
  }
  return first[1]
}

const clipEl = ref<HTMLElement | null>(null)
const frameEl = ref<HTMLIFrameElement | null>(null)
let currentHeight = 0

const apply = () => {
  const clip = clipEl.value
  const frame = frameEl.value
  if (!clip || !frame || clip.clientWidth === 0) return
  const h = Math.round(templatesHeight(clip.clientWidth))
  if (h === currentHeight) return
  currentHeight = h
  // size first, then (re)load — the browser clamps the fragment scroll to the
  // iframe's height at load time, so the height must be set before src is assigned.
  frame.style.height = `${h}px`
  clip.style.height = `${h}px`
  frame.src = SRC
}

let observer: ResizeObserver | null = null

onMounted(() => {
  apply()
  observer = new ResizeObserver(apply)
  if (clipEl.value) observer.observe(clipEl.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<style scoped>
.cv-templates-clip {
  position: relative;
  width: 100%;
  /* desktop fallback so the box isn't zero-height before the script measures the
     real container width in onMounted */
  aspect-ratio: 1010 / 6151;
  overflow: hidden;
}

.cv-templates-frame {
  display: block;
  width: 100%;
  border: none;
}
</style>
