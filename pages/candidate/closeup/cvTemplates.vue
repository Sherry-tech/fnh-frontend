<template>
  <BaseCard>
    <template #content>
      <div ref="clipEl" class="cv-templates-clip">
        <iframe
          ref="frameEl"
          src="https://www.find-hire.com/cv"
          class="cv-templates-frame"
          title="CV Templates"
          loading="lazy"
        />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
// We embed the public marketing CV page (find-hire.com/cv) and show only its
// "Professional resume templates" section and everything below it — hiding the
// cross-origin page's own navbar + hero banner at the top.
//
// Key idea (and why the previous version looked broken on smaller screens): we
// render the iframe at the REAL container width instead of a fixed 1920px design
// width that was then scaled down. Rendering at the real width lets the embedded
// page use its OWN responsive breakpoints (desktop / tablet / mobile), so text
// and layout stay legible on every device. We then clip the hero off the top
// with an overflow-hidden wrapper + a negative margin and size the wrapper to the
// rest of the document, so there's no dead scroll space below.
//
// `top` is the navbar+hero height to clip; `height` is the full document height
// (the iframe is sized to it so there's no dead scroll below). Both differ per
// Webflow breakpoint, hence the table. Values were measured against the live page
// with all hero assets loaded — i.e. how it renders in a real browser. NOTE: a
// headless browser under-renders the embedded hero (its images don't load, so it
// collapses to ~half height); don't "verify"/re-measure these headlessly or
// you'll get values that clip too little in real browsers. Re-measure in a real
// browser if the marketing page layout changes.
//   container width   hero-top   document-height
//   ≥ 1440             1105           7918
//   ≥ 992              1045           7206   (Webflow desktop)
//   ≥ 768              1298          11560   (Webflow tablet,           ≤ 991)
//   ≥ 481               965          18520   (Webflow mobile landscape, ≤ 767)
//   ≤ 480            1012–1074    18606–19233 (Webflow mobile portrait — grows as it narrows)

type Metric = { top: number; height: number }

// The portrait band grows as the viewport narrows, so interpolate between samples.
const PORTRAIT: ReadonlyArray<[width: number, top: number, height: number]> = [
  [480, 1012, 18606],
  [414, 1013, 19119],
  [375, 1032, 19158],
  [320, 1074, 19233],
]

const metricsFor = (w: number): Metric => {
  if (w >= 1440) return { top: 1105, height: 7918 }
  if (w >= 992) return { top: 1045, height: 7206 }
  if (w >= 768) return { top: 1298, height: 11560 }
  if (w >= 481) return { top: 965, height: 18520 }

  // clamp to the ends of the sampled portrait range, else interpolate
  const first = PORTRAIT[0]
  const last = PORTRAIT[PORTRAIT.length - 1]
  if (w >= first[0]) return { top: first[1], height: first[2] }
  if (w <= last[0]) return { top: last[1], height: last[2] }
  for (let i = 0; i < PORTRAIT.length - 1; i++) {
    const [w1, t1, h1] = PORTRAIT[i]
    const [w2, t2, h2] = PORTRAIT[i + 1]
    if (w <= w1 && w >= w2) {
      const f = (w - w2) / (w1 - w2)
      return { top: t2 + (t1 - t2) * f, height: h2 + (h1 - h2) * f }
    }
  }
  return { top: first[1], height: first[2] }
}

const clipEl = ref<HTMLElement | null>(null)
const frameEl = ref<HTMLIFrameElement | null>(null)

const apply = () => {
  const clip = clipEl.value
  const frame = frameEl.value
  if (!clip || !frame) return
  const { top, height } = metricsFor(clip.clientWidth)
  frame.style.height = `${height}px`
  frame.style.marginTop = `${-top}px`
  clip.style.height = `${height - top}px`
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
  /* fallback height (desktop visible region) until the script measures the real
     container width in onMounted — avoids a zero-height flash on first paint */
  aspect-ratio: 1060 / 6161;
  overflow: hidden;
}

.cv-templates-frame {
  display: block;
  width: 100%;
  border: none;
}
</style>
