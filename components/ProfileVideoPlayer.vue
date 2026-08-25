<template>
  <div ref="containerRef" class="group relative h-full w-full overflow-hidden rounded-lg border">
    <div
      v-if="!isVideoPlayed"
      class="absolute left-0 top-0 z-10 flex h-full w-full items-center justify-center bg-cover bg-center"
      :style="{ 'background-image': `url(${posterImg})` }"
    >
      <!-- iOS only. Candidates without a profile picture get no poster, and on
           iPhone a file we have not repaired yet decodes no first frame — so
           the bare white glyph sat invisible on the white card, which read as
           "empty video box". Other platforms paint a frame behind it and keep
           the original glyph untouched. -->
      <template v-if="src">
        <div
          v-if="onIos"
          class="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-black/50 transition-colors hover:bg-black/70"
          @click="playVideo"
        >
          <BaseIcon class="text-3xl text-white ph-play-fill" />
        </div>
        <BaseIcon v-else class="cursor-pointer text-4xl text-white ph-play-fill" @click="playVideo" />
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
      class="hide-start-playback h-full w-full object-contain"
      :class="{ 'cursor-pointer': isVideoPlayed }"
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

const { crossOrigin, cropStyle, measureFrame, retryWithoutCors } = useVideoLetterboxCrop(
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

// A candidate with a profile picture is never seeked to a poster frame — the
// picture is the preview — so playback is the first chance to measure that
// file. Anything already measured is settled and this costs nothing.
const onPlaying = () => {
  handleStarted()
  measureFrame()
}

const handleStarted = () => {
  // Off iOS neither the stall watch nor the cover ever engages, so this must
  // stay a no-op — `timeupdate` fires several times a second on every player.
  if (!onIos) return
  clearStallWatch()
  isPreparing.value = false
}

onMounted(() => {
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
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('webkitfullscreenchange', syncFullscreen)
  if (videoRef.value) {
    videoRef.value.removeEventListener('loadedmetadata', metadataLoaded)
    videoRef.value.removeEventListener('webkitbeginfullscreen', enterSystemPlayer)
    videoRef.value.removeEventListener('webkitendfullscreen', leaveSystemPlayer)
  }
  clearStallWatch()
})

// A new file was bound (CM dropdown: Question N -> Full interview). Every card
// in the list gets a new src at once, so this must never start playback, and
// must not probe or download either — only an explicit playVideo() may.
watch(
  () => props.src,
  () => {
    clearStallWatch()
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
  if (props.src && !props.poster) videoRef.value.currentTime = 0.5
}

const handlePause = () => {
  if (!videoRef.value) return

  isPlaying.value = false
}

const handlePlay = () => {
  isPlaying.value = true
}

const handleEnded = () => {
  isPlaying.value = false
}

const onTimeUpdate = () => {
  handleStarted()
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
