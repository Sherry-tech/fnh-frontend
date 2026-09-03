<template>
  <div ref="containerRef" class="group relative h-full w-full overflow-hidden rounded-lg border">
    <div
      v-if="!isVideoPlayed"
      class="absolute left-0 top-0 z-10 flex h-full w-full items-center justify-center bg-cover bg-center"
      :style="{ 'background-image': `url(${posterImg})` }"
    >
      <!-- A still lifted out of a *different* file than the one that plays. A merged interview
           opens with the question segment — in merge-video mode the recruiter's own clip — so its
           first frame is the same face on every card in the list. `posterSrc` points at the
           candidate's own answer instead; the media fragment makes the element paint that frame
           without any of the canvas/CORS work a real poster image would need. -->
      <video
        v-if="stillSrc"
        ref="stillRef"
        :crossorigin="stillCrossOrigin"
        :src="stillSrc"
        class="absolute inset-0 h-full w-full object-cover transition-opacity duration-150"
        :class="stillReady ? 'opacity-100' : 'opacity-0'"
        :style="stillCropStyle"
        preload="metadata"
        muted
        playsinline
        tabindex="-1"
        @loadeddata="measureStillFrame"
        @seeked="measureStillFrame"
        @error="handleStillError"
      />
      <!-- iOS only. Candidates without a profile picture get no poster, and on
           iPhone a file we have not repaired yet decodes no first frame — so
           the bare white glyph sat invisible on the white card, which read as
           "empty video box". Other platforms paint a frame behind it and keep
           the original glyph untouched. -->
      <template v-if="src">
        <div
          v-if="onIos"
          class="relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-black/50 transition-colors hover:bg-black/70"
          @click="playVideo"
        >
          <BaseIcon class="text-3xl text-white ph-play-fill" />
        </div>
        <BaseIcon v-else class="relative cursor-pointer text-4xl text-white ph-play-fill" @click="playVideo" />
      </template>
    </div>
    <!-- Covers the element from the tap until frames actually arrive. Must be
         fully opaque: iOS paints its "unsupported media" glyph underneath for
         the second or so between the doomed streaming attempt and the repaired
         blob, and a translucent scrim lets it show through. -->
    <div
      v-if="isPreparing || isRepairing"
      class="absolute left-0 top-0 z-20 flex h-full w-full items-center justify-center bg-surface-900"
    >
      <BaseProgressSpinner style="width: 2.5rem; height: 2.5rem" strokeWidth="4" />
    </div>
    <video
      v-if="src"
      ref="videoRef"
      :crossorigin="crossOrigin"
      class="hide-start-playback h-full w-full transition-opacity duration-150"
      :class="[
        isFullscreen ? 'object-contain' : 'object-cover',
        cropReady ? 'opacity-100' : 'opacity-0',
        { 'cursor-pointer': isVideoPlayed },
      ]"
      :style="isFullscreen ? undefined : cropStyle"
      :src="playSrc"
      :poster="poster"
      preload="metadata"
      disablepictureinpicture=""
      playsinline
      controlslist="nodownload"
      :controls="isFullscreen"
      @click="togglePlay"
      @play="handlePlay"
      @pause="handlePause"
      @ended="handleEnded"
      @error="handleError"
      @loadeddata="measureFrame"
      @seeked="measureFrame"
      @durationchange="syncDuration"
      @playing="onPlaying"
      @timeupdate="onTimeUpdate"
      @contextmenu="
        e => {
          e.preventDefault()
        }
      "
    />
    <!-- Our own controls. The card crops into the answer with a transform on
         the element, and the native bar is part of that element — it would be
         blown up and pushed off the card along with the padding being cropped
         away. Full screen hands playback back to the browser's own player,
         where the whole frame is visible again. -->
    <div
      v-if="isVideoPlayed && !isFullscreen"
      class="absolute inset-x-0 bottom-0 z-10 flex items-center gap-1.5 bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-6 text-white transition-opacity duration-200"
      :class="
        isPlaying
          ? 'pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100'
          : 'opacity-100'
      "
    >
      <button
        type="button"
        class="shrink-0 leading-none"
        :aria-label="isPlaying ? $t('global.buttons.pause') : $t('global.buttons.play')"
        @click="togglePlay"
      >
        <BaseIcon class="text-lg" :class="isPlaying ? 'ph-pause-fill' : 'ph-play-fill'" />
      </button>
      <input
        type="range"
        class="video-scrubber min-w-0 flex-1"
        min="0"
        :max="scrubberMax"
        step="0.1"
        :value="currentTime"
        :style="{ '--played': `${playedPercent}%` }"
        :aria-label="$t('global.buttons.playbackPosition')"
        @input="seek"
      />
      <span class="shrink-0 text-[10px] tabular-nums">{{ timerFormat(currentTime) }}</span>
      <button
        type="button"
        class="shrink-0 leading-none"
        :aria-label="isMuted ? $t('global.buttons.unmute') : $t('global.buttons.mute')"
        @click="toggleMute"
      >
        <BaseIcon class="text-lg" :class="isMuted ? 'ph-speaker-simple-slash-fill' : 'ph-speaker-simple-high-fill'" />
      </button>
      <button
        type="button"
        class="shrink-0 leading-none"
        :aria-label="$t('global.buttons.fullscreen')"
        @click="toggleFullscreen"
      >
        <BaseIcon class="text-lg ph-corners-out" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import defaultImg from '~/assets/images/user/default-pic.png'

const props = defineProps<{
  poster?: string
  src?: string
  /** A second video to take the idle still from, for when `src`'s own first frame is not the
   *  subject — see the still element in the template. Ignored while `poster` carries a picture. */
  posterSrc?: string
}>()

// Nothing decoded this long after a tap means the streaming path is not going
// to recover on its own — iOS does not reliably emit `error` for a file it
// cannot start, it just buffers forever (see useIosVideoRepair).
const STALL_GRACE_MS = 6000

// Candidate profile videos come off the same backend encoder as the merged
// interviews and carry the same bogus H.264 level (measured: 2 of the 3 sampled
// profile videos were level 6.2), so this player repairs every src it is given.
const onIos = isIos()

const videoRef = ref<HTMLVideoElement>()
const containerRef = ref<HTMLDivElement>()
const isPlaying = ref(false)
const isVideoPlayed = ref<boolean>(false)
// The user asked for *this* src. Distinguishes a blob swapping in mid-attempt
// (resume) from the bound url changing underneath us (do not autoplay).
const playIntent = ref<boolean>(false)
const isPreparing = ref<boolean>(false)
// Full screen is the way back to the whole padded frame, so it is what turns
// the crop off — and playback there belongs to the browser's own player.
const isFullscreen = ref<boolean>(false)
const duration = ref<number>(0)
const currentTime = ref<number>(0)
const isMuted = ref<boolean>(false)

const { crossOrigin, cropStyle, measureFrame, retryWithoutCors, hasVerdict } = useVideoLetterboxCrop(
  videoRef,
  containerRef,
  toRef(props, 'src'),
)

const { playSrc, isRepairing, ensurePlayable, repairNow } = useIosVideoRepair(toRef(props, 'src'), {
  onEvicted: () => {
    // Our blob was revoked for another player. Fall back to the idle poster so
    // the card offers "play" again instead of rendering a dead src.
    isVideoPlayed.value = false
    isPlaying.value = false
    playIntent.value = false
    isPreparing.value = false
    clearStallWatch()
  },
})

let stallTimer: ReturnType<typeof setTimeout> | undefined

const clearStallWatch = () => {
  if (!stallTimer) return
  clearTimeout(stallTimer)
  stallTimer = undefined
}

const armStallWatch = () => {
  clearStallWatch()
  stallTimer = setTimeout(async () => {
    stallTimer = undefined
    // Frames are decoded — the user may simply have paused before playback
    // reported progress. Nothing left to hide.
    if ((videoRef.value?.readyState ?? 0) >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      isPreparing.value = false
      return
    }
    // Repair is the last option left; if it cannot help either, stop covering
    // the element and let the native failure surface.
    if (!(await repairNow())) isPreparing.value = false
  }, STALL_GRACE_MS)
}

// How long the element stays hidden waiting for a first crop verdict. Long
// enough for a frame to decode over a slow connection, short enough that a file
// which never yields one is not held back noticeably.
const CROP_REVEAL_MS = 1200

// The crop is decided from the frame on screen, so the element must not be
// painted before the first verdict — that pop from the whole padded frame to
// the crop is what reads as a flicker on load. Anything unmeasurable falls
// back to plain `cover` once the timer runs out.
const cropReady = ref<boolean>(false)
let revealTimer: ReturnType<typeof setTimeout> | undefined

const armReveal = () => {
  clearTimeout(revealTimer)
  cropReady.value = hasVerdict.value
  if (cropReady.value) return
  revealTimer = setTimeout(() => (cropReady.value = true), CROP_REVEAL_MS)
}

watch(hasVerdict, verdict => {
  if (!verdict) return
  clearTimeout(revealTimer)
  cropReady.value = true
})

// Chrome and Safari hand us a callback per presented frame, which is what lets
// the crop change on the same frame as a cut between segments instead of a few
// hundred milliseconds after it. Firefox has no equivalent and keeps the
// `timeupdate` path, which reads about four times a second.
type FrameCallbackVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: () => void) => number
  cancelVideoFrameCallback?: (handle: number) => void
}

let frameCallback: number | undefined

const trackFrames = () => {
  const el = videoRef.value as FrameCallbackVideo | undefined
  if (!el?.requestVideoFrameCallback || frameCallback !== undefined) return
  frameCallback = el.requestVideoFrameCallback(() => {
    frameCallback = undefined
    // Reading is throttled inside the composable, so a 60fps callback does not
    // mean 60 canvas scans a second.
    measureFrame()
    if (!el.paused && !el.ended) trackFrames()
  })
}

const stopTrackingFrames = () => {
  const el = videoRef.value as FrameCallbackVideo | undefined
  if (frameCallback !== undefined) el?.cancelVideoFrameCallback?.(frameCallback)
  frameCallback = undefined
}

// A candidate with a profile picture is never seeked to a poster frame — the
// picture is the preview — so playback is the first chance to measure that
// file. Anything already measured is settled and this costs nothing.
const onPlaying = () => {
  handleStarted()
  measureFrame()
  trackFrames()
}

const handleStarted = () => {
  // Off iOS neither the stall watch nor the cover ever engages, so this must
  // stay a no-op — `timeupdate` fires several times a second on every player.
  if (!onIos) return
  clearStallWatch()
  isPreparing.value = false
}

onMounted(() => {
  armReveal()
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('webkitfullscreenchange', syncFullscreen)
  if (videoRef.value) {
    videoRef.value.addEventListener('loadedmetadata', metadataLoaded)
    // iPhone has no element full screen — the video hands over to the system
    // player instead, and only these two events report it.
    videoRef.value.addEventListener('webkitbeginfullscreen', enterSystemPlayer)
    videoRef.value.addEventListener('webkitendfullscreen', leaveSystemPlayer)
  }
})

onBeforeUnmount(() => {
  clearTimeout(stillRevealTimer)
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('webkitfullscreenchange', syncFullscreen)
  if (videoRef.value) {
    videoRef.value.removeEventListener('loadedmetadata', metadataLoaded)
    videoRef.value.removeEventListener('webkitbeginfullscreen', enterSystemPlayer)
    videoRef.value.removeEventListener('webkitendfullscreen', leaveSystemPlayer)
  }
  clearStallWatch()
  stopTrackingFrames()
  clearTimeout(revealTimer)
})

// A new file was bound (CM dropdown: Question N -> Full interview). Every card
// in the list gets a new src at once, so this must never start playback, and
// must not probe or download either — only an explicit playVideo() may.
watch(
  () => props.src,
  () => {
    clearStallWatch()
    stopTrackingFrames()
    armReveal()
    playIntent.value = false
    isPreparing.value = false
    isPlaying.value = false
    // iOS only. The repaired blob was just released, so the element is back on
    // the raw url — leaving the native controls up would let a tap on the
    // native play button start it without ever going through playVideo(),
    // which is the only path that arms the repair. Dropping to the poster
    // makes our handler the sole entry point. Other platforms keep the
    // long-standing behaviour of holding controls across a src swap.
    if (!onIos) return
    isVideoPlayed.value = false
  },
)

// Resumes the attempt the user actually made once the repaired blob lands.
watch(playSrc, async () => {
  if (!playIntent.value) return
  await nextTick()
  videoRef.value?.play().catch(() => {})
  if (onIos) armStallWatch()
})

const handleError = async () => {
  // Off iOS an element error keeps reaching the browser untouched, exactly as
  // before this fix existed — bar the one failure we can cause ourselves, the
  // CORS-mode load the frame measurement asks for.
  if (!onIos) {
    if (await retryWithoutCors()) resumeAfterReload()
    return
  }
  clearStallWatch()
  // Gated on isVideoPlayed: `preload="metadata"` alone makes iOS error out on a
  // moov-at-end file, and an ungated fallback would silently download every
  // video on a candidate list before anyone pressed play.
  if (!isVideoPlayed.value) return
  if (await repairNow()) return
  // The repair could not help either, so the CORS-mode load is the last thing
  // left that is ours to undo before the failure is really the file's. Either
  // way this is the end of the line, so the cover comes off rather than
  // spinning over a file nothing else is going to fix.
  if (await retryWithoutCors()) resumeAfterReload()
  isPreparing.value = false
}

// Dropping CORS mode reloads the element from scratch, so an attempt the user
// had already made has to be re-issued.
const resumeAfterReload = () => {
  if (!playIntent.value) return
  videoRef.value?.play().catch(() => {})
}

const posterImg = computed(() => {
  if (props.src && !props.poster) return ''
  else if (!props.poster && !props.src) return defaultImg
  else return props.poster || ''
})

// Half a second in: frame 0 of a phone recording is regularly still the sensor warming up, and the
// seek the main element does for its own frame settles on the same spot.
const stillSrc = computed(() => (posterImg.value || !props.posterSrc ? '' : `${props.posterSrc}#t=0.5`))

// The still is a *different* file with its own padding, and the merged interview's verdict
// describes its question segment — full frame, no bars — so it cannot be borrowed. A phone-recorded
// answer is pillarboxed onto the same 640x360 canvas as everything else, and plain `cover` on a
// square card leaves those bars down both sides; measuring this file zooms them off the card.
const stillRef = ref<HTMLVideoElement>()
const stillUrl = computed(() => (stillSrc.value ? props.posterSrc : undefined))
const {
  crossOrigin: stillCrossOrigin,
  cropStyle: stillCropStyle,
  measureFrame: measureStillFrame,
  retryWithoutCors: retryStillWithoutCors,
  hasVerdict: stillHasVerdict,
} = useVideoLetterboxCrop(stillRef, containerRef, stillUrl)

// Same reasoning as `cropReady` above: the crop is decided off the decoded frame, so painting the
// still before the first verdict is what the pop from padded frame to crop reads as.
const stillReady = ref<boolean>(false)
let stillRevealTimer: ReturnType<typeof setTimeout> | undefined

watch(
  [stillHasVerdict, stillSrc],
  ([verdict, src]) => {
    clearTimeout(stillRevealTimer)
    stillReady.value = !src || verdict
    if (stillReady.value) return
    stillRevealTimer = setTimeout(() => (stillReady.value = true), CROP_REVEAL_MS)
  },
  { immediate: true },
)

// A host without the CORS header costs the zoom, never the still itself.
const handleStillError = () => retryStillWithoutCors()

const playVideo = () => {
  if (!videoRef.value) return
  if (!isVideoPlayed.value) {
    isVideoPlayed.value = true
  }
  playIntent.value = true
  // Fire play() inside the tap itself so the element keeps its gesture unlock —
  // every repair path is async and would otherwise lose it, leaving iOS to
  // reject the programmatic play() that follows.
  videoRef.value.play().catch(() => {})
  isPlaying.value = true
  if (onIos) {
    isPreparing.value = true
    armStallWatch()
    // Runs alongside the streaming attempt: a well-formed file keeps playing
    // and pays three small range requests, a broken one switches to the repair.
    ensurePlayable()
  }
}

const metadataLoaded = () => {
  if (!videoRef.value) return
  // iOS only, and only while the user is mid-attempt: a repaired blob just
  // swapped in, and seeking then would drop them half a second into the video.
  // Off iOS a blob never swaps in, so the seek runs unconditionally as before.
  if (onIos && playIntent.value) return
  // A still off another file is already covering the element, so seeking this one buys nothing —
  // and leaving it at 0 means play() starts the interview at its beginning rather than half a
  // second in.
  if (stillSrc.value) return
  if (props.src && !props.poster) videoRef.value.currentTime = 0.5
}

const handlePause = () => {
  if (!videoRef.value) return

  stopTrackingFrames()
  isPlaying.value = false
}

const handlePlay = () => {
  isPlaying.value = true
}

const handleEnded = () => {
  stopTrackingFrames()
  isPlaying.value = false
}

const onTimeUpdate = () => {
  handleStarted()
  // The crop follows what is on screen. A merged interview interleaves
  // full-frame question segments with padded answers, so the geometry has to
  // be re-read as it plays instead of being decided once off the thumbnail —
  // the reading is throttled inside the composable.
  measureFrame()
  if (videoRef.value) currentTime.value = videoRef.value.currentTime
}

const syncDuration = () => {
  const el = videoRef.value
  if (el && Number.isFinite(el.duration)) duration.value = el.duration
}

// A range needs a span to sit in; the real one arrives with the metadata.
const scrubberMax = computed(() => duration.value || 1)
const playedPercent = computed(() => (duration.value ? (currentTime.value / duration.value) * 100 : 0))

const seek = (event: Event) => {
  const el = videoRef.value
  const value = Number((event.target as HTMLInputElement).value)
  if (!el || Number.isNaN(value)) return
  el.currentTime = value
  // `timeupdate` follows, but not before the thumb would snap back.
  currentTime.value = value
}

const togglePlay = () => {
  const el = videoRef.value
  if (!el) return
  // Before the first play everything still has to go through playVideo() — it
  // is the only path that arms the iOS repair.
  if (!isVideoPlayed.value) return playVideo()
  if (el.paused) el.play().catch(() => {})
  else el.pause()
}

const toggleMute = () => {
  const el = videoRef.value
  if (!el) return
  el.muted = !el.muted
  isMuted.value = el.muted
}

type FullscreenVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void
  webkitRequestFullscreen?: () => void
}

const syncFullscreen = () => {
  const active =
    document.fullscreenElement || (document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement
  isFullscreen.value = !!videoRef.value && active === videoRef.value
}

const enterSystemPlayer = () => (isFullscreen.value = true)
const leaveSystemPlayer = () => (isFullscreen.value = false)

const toggleFullscreen = async () => {
  const el = videoRef.value as FullscreenVideo | undefined
  if (!el) return
  if (isFullscreen.value) {
    const exit = document.exitFullscreen?.bind(document)
    if (exit) await exit().catch(() => {})
    else (document as Document & { webkitExitFullscreen?: () => void }).webkitExitFullscreen?.()
    return
  }
  // The browser draws the control bar in full screen, and the attribute has to
  // be on the element before it opens. Anything that fails to open full screen
  // keeps our own bar instead.
  el.controls = true
  try {
    if (el.requestFullscreen) await el.requestFullscreen()
    else if (el.webkitEnterFullscreen) el.webkitEnterFullscreen()
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen()
    else el.controls = false
  } catch {
    el.controls = false
  }
}
</script>

<style scoped>
.video-scrubber {
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  border-radius: 9999px;
  cursor: pointer;
  background: linear-gradient(to right, #fff 0, #fff var(--played, 0%), rgb(255 255 255 / 35%) var(--played, 0%));
}

.video-scrubber::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background: #fff;
}

.video-scrubber::-moz-range-thumb {
  width: 10px;
  height: 10px;
  border: 0;
  border-radius: 9999px;
  background: #fff;
}
</style>
