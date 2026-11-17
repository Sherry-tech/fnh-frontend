<template>
  <div class="h-full w-full">
    <video
      ref="videoElement"
      class="h-full min-h-96 w-full -scale-x-100 rounded-xl bg-surface-900 object-cover"
      :src="video?.videoFile"
      preload="metadata"
      playsinline
      disablepictureinpicture
      controlslist="nodownload"
      @contextmenu="
        e => {
          e.preventDefault()
        }
      "
      @loadedmetadata="showStartFrame"
      @timeupdate="croppedListener"
      @seeked="syncTime"
      @play="syncPlaying"
      @pause="syncPlaying"
      @ended="syncPlaying"
      @emptied="syncPlaying"
    />

    <!-- Tap anywhere on the video to play / pause. The glyph fades out shortly after playback starts. -->
    <button
      type="button"
      class="group absolute inset-0 flex items-center justify-center rounded-xl focus:outline-none"
      :aria-label="isPlaying ? t('videoInterview.desktop.trimming.pause') : t('videoInterview.desktop.trimming.play')"
      @click="isPlaying ? pauseVideo() : playVideo()"
    >
      <span
        class="flex size-16 items-center justify-center rounded-full bg-black/40 text-white ring-1 ring-white/25 backdrop-blur-md transition-[opacity,transform] duration-300 group-hover:scale-105 group-focus-visible:opacity-100 group-focus-visible:ring-2 group-focus-visible:ring-white group-active:scale-95 lg:size-[72px]"
        :class="isPlaying ? 'opacity-0 delay-500' : 'opacity-100'"
      >
        <BaseIcon v-if="isPlaying" class="text-3xl ph-pause-fill" />
        <BaseIcon v-else class="ml-1 text-3xl ph-play-fill" />
      </span>
    </button>

    <!-- Trim timeline -->
    <div
      class="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 rounded-b-xl bg-gradient-to-t from-black/75 via-black/40 to-transparent"
      aria-hidden="true"
    />
    <div class="absolute inset-x-0 bottom-0 z-20 px-4 pb-4 lg:px-5 lg:pb-5">
      <div class="mb-2 flex items-center justify-between gap-3 text-white">
        <p class="text-sm font-semibold tabular-nums drop-shadow">
          {{ timerFormat(currentTime) }}
          <span class="font-medium text-white/60">/ {{ timerFormat(maxSliderValue) }}</span>
        </p>
        <p
          class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold tabular-nums ring-1 ring-inset ring-white/20 backdrop-blur-md"
          :title="t('videoInterview.desktop.trimming.selected')"
        >
          <BaseIcon class="text-sm ph-scissors" />
          {{ timerFormat(sliderValues[0]) }} – {{ timerFormat(sliderValues[1]) }}
        </p>
      </div>

      <div
        class="relative h-11 cursor-pointer touch-none select-none"
        :class="{ 'pointer-events-none opacity-60': !maxSliderValue }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @lostpointercapture="onPointerUp"
      >
        <!-- Track with a time-ruler texture; the parts that will be cut are dimmed -->
        <div class="absolute inset-0 overflow-hidden rounded-[10px] bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur-sm">
          <div class="vt-ruler absolute inset-x-4 inset-y-0" />
          <div class="absolute inset-y-0 left-4 right-4">
            <div class="absolute inset-y-0 -left-4 bg-black/55" :style="{ width: `calc(${startPct}% + 1rem)` }" />
            <div class="absolute inset-y-0 -right-4 bg-black/55" :style="{ width: `calc(${100 - endPct}% + 1rem)` }" />
          </div>
        </div>

        <div ref="rail" class="absolute inset-y-0 left-4 right-4">
          <!-- Kept range frame -->
          <div
            class="absolute inset-y-0 border-y-[3px] border-primary-500"
            :style="{ left: `${startPct}%`, right: `${100 - endPct}%` }"
          />

          <!-- Start / end handles -->
          <div
            v-for="thumb in thumbs"
            :key="thumb"
            :data-thumb="thumb"
            role="slider"
            tabindex="0"
            :aria-label="thumb === 'start' ? t('videoInterview.desktop.trimming.trimStart') : t('videoInterview.desktop.trimming.trimEnd')"
            aria-valuemin="0"
            :aria-valuemax="Math.round(maxSliderValue * 10) / 10"
            :aria-valuenow="Math.round(thumbValue(thumb) * 10) / 10"
            :aria-valuetext="timerFormat(thumbValue(thumb))"
            class="vt-handle absolute inset-y-0 flex w-4 cursor-ew-resize items-center justify-center bg-primary-500 text-surface-900 shadow-[0_2px_8px_rgba(0,0,0,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-white"
            :class="thumb === 'start' ? '-translate-x-full rounded-l-[10px]' : 'rounded-r-[10px]'"
            :style="{ left: `${thumb === 'start' ? startPct : endPct}%` }"
            @keydown="onThumbKey(thumb, $event)"
          >
            <span class="h-4 w-[3px] rounded-full bg-surface-900/70" />
            <span
              v-if="dragging === thumb"
              class="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-surface-900 px-2 py-1 text-xs font-semibold tabular-nums text-white shadow-lg"
            >
              {{ timerFormat(thumbValue(thumb)) }}
            </span>
          </div>

          <!-- Playhead. Not a pointer target itself (it sits on top of a handle at the range edges): pressing
               anywhere on the track scrubs. It stays focusable for the arrow keys. -->
          <div
            data-thumb="playhead"
            role="slider"
            tabindex="0"
            :aria-label="t('videoInterview.desktop.trimming.seek')"
            :aria-valuemin="Math.round(sliderValues[0] * 10) / 10"
            :aria-valuemax="Math.round(sliderValues[1] * 10) / 10"
            :aria-valuenow="Math.round(currentTime * 10) / 10"
            :aria-valuetext="timerFormat(currentTime)"
            class="vt-playhead pointer-events-none absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full bg-white outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            :style="{ left: `${playPct}%` }"
            @keydown="onThumbKey('playhead', $event)"
          />
        </div>
      </div>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { RecordedVideo } from '~/ts/types/jobcode.types'
import getBlobDuration from 'get-blob-duration'

const MIN_TRIM_SECONDS = 10
const thumbs = ['start', 'end'] as const

const videoElement = ref<HTMLVideoElement>()
const rail = ref<HTMLElement>()

const props = defineProps<{
  video?: RecordedVideo
}>()

const { t } = useI18n()
const { showWarning } = useMetruToast()

const sliderValues = ref([0, 0])
const maxSliderValue = ref(0)
const currentTime = ref(0)

const lastStartTime = ref(0)
const lastEndTime = ref(0)

const pct = (time: number) => (maxSliderValue.value ? Math.min(100, Math.max(0, (time / maxSliderValue.value) * 100)) : 0)
const startPct = computed(() => pct(sliderValues.value[0]))
const endPct = computed(() => (maxSliderValue.value ? pct(sliderValues.value[1]) : 100))
const playPct = computed(() => pct(currentTime.value))

// The icon follows the element, not the taps. The same <video> is reused for every answer, and a new src stops
// playback without a "pause" event (only "emptied"); a video that plays to its end stops by itself. A flag set
// on tap stayed "playing" in both cases, so the next answer showed the pause icon and needed two taps.
const isPlaying = ref(false)
const syncPlaying = () => {
  const el = videoElement.value
  isPlaying.value = !!el && !el.paused && !el.ended
}

const syncTime = () => {
  if (videoElement.value) currentTime.value = videoElement.value.currentTime
}

// Saved trim of an answer the candidate comes back to. trimStartTime 0 is a valid trim (only the end cut).
const savedRange = (video?: RecordedVideo): [number, number] | undefined => {
  const { isTrimmed, trimStartTime, trimEndTime } = video ?? {}
  return isTrimmed && trimStartTime !== undefined && trimEndTime !== undefined
    ? [trimStartTime, trimEndTime]
    : undefined
}

// iOS Safari decodes no frame until playback starts, so the card showed only its background colour. A seek once
// the metadata is in makes it decode and show that frame (the same thing WebKit does for a "#t=" start fragment).
// The tiny offset makes it a real seek even when the kept range starts at 0.
const showStartFrame = () => {
  const el = videoElement.value
  if (!el || !el.paused) return
  el.currentTime = Math.max(savedRange(props.video)?.[0] ?? 0, 0.001)
}

const playVideo = () => {
  const el = videoElement.value
  if (!el) return
  const [start, end] = sliderValues.value
  // Start again from the beginning of the kept range when the playhead is outside it (e.g. it stopped at the end).
  if (el.ended || el.currentTime < start || (end > 0 && el.currentTime >= end)) el.currentTime = start
  el.play().catch(syncPlaying)
}

const pauseVideo = () => {
  videoElement.value?.pause()
}

const seekTo = (time: number) => {
  const el = videoElement.value
  if (!el) return
  el.currentTime = time
  currentTime.value = time
}

const croppedListener = () => {
  if (!videoElement.value) return
  if (!dragging.value) currentTime.value = videoElement.value.currentTime
  const end = sliderValues.value[1]
  if (end > 0 && videoElement.value.currentTime >= end) {
    pauseVideo()
  }
}

// Smooth playhead: timeupdate only fires ~4 times a second, so follow the element every frame while it plays.
// This also stops playback at the trim end within a frame instead of up to 250 ms late.
const { pause: stopFollowing, resume: startFollowing } = useRafFn(() => croppedListener(), { immediate: false })
watch(isPlaying, playing => (playing ? startFollowing() : stopFollowing()))

// ---- Timeline interaction -------------------------------------------------------------------------------------
type Thumb = 'start' | 'end' | 'playhead'
const dragging = ref<Thumb>()
let grabOffset = 0
// The candidate pushed a handle against the minimum length during this gesture → explain it once on release.
let hitMinLength = false

const minGap = () => Math.min(MIN_TRIM_SECONDS, maxSliderValue.value)

const thumbValue = (thumb: Thumb) =>
  thumb === 'start' ? sliderValues.value[0] : thumb === 'end' ? sliderValues.value[1] : currentTime.value

const timeAt = (clientX: number) => {
  const rect = rail.value?.getBoundingClientRect()
  if (!rect || !rect.width) return 0
  return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * maxSliderValue.value
}

const setThumb = (thumb: Thumb, time: number) => {
  const [start, end] = sliderValues.value
  const max = maxSliderValue.value
  if (thumb === 'start') {
    const limit = Math.max(0, end - minGap())
    if (time > limit) hitMinLength = true
    const next = Math.min(Math.max(0, time), limit)
    sliderValues.value = [next, end]
    seekTo(next)
  } else if (thumb === 'end') {
    const limit = Math.min(max, start + minGap())
    if (time < limit) hitMinLength = true
    const next = Math.max(Math.min(max, time), limit)
    sliderValues.value = [start, next]
    seekTo(next)
  } else {
    seekTo(Math.min(Math.max(time, start), end || max))
  }
}

// After a trim change the preview starts from the beginning of the kept range again (as before the redesign).
const finishTrimChange = () => {
  if (hitMinLength) {
    showWarning({ message: t('videoInterview.desktop.trimming.minLength', { n: MIN_TRIM_SECONDS }) })
    hitMinLength = false
  }
  seekTo(sliderValues.value[0])
}

const onPointerDown = (event: PointerEvent) => {
  if (!maxSliderValue.value || (event.pointerType === 'mouse' && event.button !== 0)) return
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-thumb]')
  const thumb = (target?.dataset.thumb as Thumb | undefined) ?? 'playhead'
  const pointerTime = timeAt(event.clientX)

  if (thumb !== 'playhead') pauseVideo()
  dragging.value = thumb
  hitMinLength = false
  // Grabbing a handle off-centre must not make it jump; a tap on the bare track moves the playhead there.
  grabOffset = target ? pointerTime - thumbValue(thumb) : 0
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  if (!target) setThumb('playhead', pointerTime)
  event.preventDefault()
}

const onPointerMove = (event: PointerEvent) => {
  if (!dragging.value) return
  setThumb(dragging.value, timeAt(event.clientX) - grabOffset)
}

const onPointerUp = () => {
  const thumb = dragging.value
  if (!thumb) return
  dragging.value = undefined
  if (thumb !== 'playhead') finishTrimChange()
}

const onThumbKey = (thumb: Thumb, event: KeyboardEvent) => {
  const max = maxSliderValue.value
  if (!max) return
  const value = thumbValue(thumb)
  const steps: Record<string, number> = {
    ArrowLeft: value - 0.5,
    ArrowDown: value - 0.5,
    ArrowRight: value + 0.5,
    ArrowUp: value + 0.5,
    PageDown: value - 5,
    PageUp: value + 5,
    Home: 0,
    End: max,
  }
  if (!(event.key in steps)) return
  event.preventDefault()
  if (thumb !== 'playhead') pauseVideo()
  hitMinLength = false
  setThumb(thumb, steps[event.key])
  if (thumb !== 'playhead' && hitMinLength) {
    showWarning({ message: t('videoInterview.desktop.trimming.minLength', { n: MIN_TRIM_SECONDS }) })
    hitMinLength = false
  }
}

const setRange = async () => {
  const video = props.video
  if (!video?.videoFile) return
  const videoDuration = await getBlobDuration(video.videoFile)
  // Back/Continue tapped while this was measuring: the newer answer sets the range.
  if (props.video !== video) return
  maxSliderValue.value = videoDuration
  sliderValues.value = savedRange(video) ?? [0, videoDuration]
  currentTime.value = sliderValues.value[0]

  lastStartTime.value = sliderValues.value[0]
  lastEndTime.value = sliderValues.value[1]
}

watchEffect(() => {
  if (props.video) setRange()
})

// Leaving the step: stop the sound now, not when the exit animation removes the element.
onBeforeUnmount(() => {
  videoElement.value?.pause()
})

defineExpose({
  sliderValues,
  videoDuration: maxSliderValue,
})
</script>

<style scoped>
/* Second ticks of a ruler: a long tick every 8th line, short ones between. Pure decoration, no fake waveform. */
.vt-ruler {
  background-image:
    repeating-linear-gradient(to right, rgba(255, 255, 255, 0.35) 0 1px, transparent 1px 48px),
    repeating-linear-gradient(to right, rgba(255, 255, 255, 0.2) 0 1px, transparent 1px 6px);
  background-size:
    100% 55%,
    100% 28%;
  background-position:
    0 50%,
    0 50%;
  background-repeat: repeat-x;
}

/* Bigger touch target than the 16 px handle. */
.vt-handle::before {
  content: '';
  position: absolute;
  inset: -8px -10px;
}

.vt-playhead {
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.25),
    0 2px 8px rgba(0, 0, 0, 0.45);
}
.vt-playhead::after {
  content: '';
  position: absolute;
  top: -4px;
  left: 50%;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background: #fff;
  transform: translateX(-50%);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
}
</style>
