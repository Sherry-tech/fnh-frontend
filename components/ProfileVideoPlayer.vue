<template>
  <div class="relative h-full w-full overflow-hidden rounded-lg border">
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
      class="hide-start-playback h-full w-full object-contain"
      :src="playSrc"
      :poster="poster"
      preload="metadata"
      disablepictureinpicture=""
      playsinline
      controlslist="nodownload"
      :controls="isVideoPlayed"
      @pause="handlePause"
      @error="handleError"
      @playing="handleStarted"
      @timeupdate="handleStarted"
      @contextmenu="
        e => {
          e.preventDefault()
        }
      "
    />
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
const isPlaying = ref(false)
const isVideoPlayed = ref<boolean>(false)
// The user asked for *this* src. Distinguishes a blob swapping in mid-attempt
// (resume) from the bound url changing underneath us (do not autoplay).
const playIntent = ref<boolean>(false)
const isPreparing = ref<boolean>(false)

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

const handleStarted = () => {
  // Off iOS neither the stall watch nor the cover ever engages, so this must
  // stay a no-op — `timeupdate` fires several times a second on every player.
  if (!onIos) return
  clearStallWatch()
  isPreparing.value = false
}

onMounted(() => {
  if (videoRef.value) {
    videoRef.value.addEventListener('loadedmetadata', metadataLoaded)
  }
})

onBeforeUnmount(() => {
  if (videoRef.value) {
    videoRef.value.removeEventListener('loadedmetadata', metadataLoaded)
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
  // before this fix existed.
  if (!onIos) return
  clearStallWatch()
  // Gated on isVideoPlayed: `preload="metadata"` alone makes iOS error out on a
  // moov-at-end file, and an ungated fallback would silently download every
  // video on a candidate list before anyone pressed play.
  if (!isVideoPlayed.value) return
  if (!(await repairNow())) isPreparing.value = false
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
  videoRef.value.controls = true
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
</script>
