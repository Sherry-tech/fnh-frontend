<template>
  <div class="relative h-full w-full">
    <div
      class="absolute bottom-0 left-0 right-0 top-0 z-[5] flex items-center justify-center"
      v-if="(showPlayIcon || true) && !isVideoPlayed && videoUrl"
    >
      <!-- iOS only. Elsewhere `loadVideoFrame` seeks out a real poster frame
           for the glyph to sit on; on iPhone a file we have not repaired yet
           decodes no frame at all, leaving a light glyph on a white card —
           invisible, which reads as "empty video box". The scrim fixes that,
           and other platforms keep the original glyph untouched. -->
      <div
        v-if="onIos"
        class="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-black/50 transition-colors hover:bg-black/70"
        @click="playVideo"
      >
        <i class="iconify text-3xl text-white ph-play-fill" />
      </div>
      <i v-else class="iconify cursor-pointer text-4xl text-gray-300 shadow-md ph-play-fill" @click="playVideo" />
    </div>

    <div
      v-if="isVideoProcessing"
      class="bg-[rgba(0, 0, 0, 0.7)] absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center gap-2"
    >
      <div class="text-xl font-medium">{{ processingHeading || 'processing' }}</div>
      <div v-if="processingText" class="text-xs font-medium">{{ processingText }}</div>
    </div>

    <!-- Covers the element from the tap until frames actually arrive. Must be
         fully opaque: iOS paints its "unsupported media" glyph underneath in
         the gap between the doomed streaming attempt and the repaired blob,
         and a translucent scrim lets it show through. -->
    <div
      v-if="isPreparing || isRepairing"
      class="absolute bottom-0 left-0 right-0 top-0 z-10 flex items-center justify-center bg-surface-900"
    >
      <BaseProgressSpinner style="width: 2.5rem; height: 2.5rem" strokeWidth="4" />
    </div>

    <div class="h-full">
      <video
        ref="videoPlayer"
        class="hide-start-playback h-full w-full object-cover"
        :class="[displayAsIs ? '!object-contain' : '']"
        :src="playSrc"
        :poster="computedPosterImage"
        playsinline
        preload="metadata"
        disable-picture-in-picture
        :controls="isVideoPlayed"
        :controlslist="!showDownload ? 'nodownload' : ''"
        @pause="isVideoPlaying = false"
        @error="handleError"
        @playing="handleStarted"
        @timeupdate="handleStarted"
        @contextmenu="
          (e: any) => {
            e.preventDefault()
          }
        "
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import defaultImg from '../../public/images/default-pic.png'
const isVideoPlaying = ref<boolean>(false)
const isVideoPlayed = ref<boolean>(false)
const videoPlayer = ref<HTMLMediaElement | null>(null)

// isVideoProcessing = false,
//   showPlayIcon = true,
//   displayAsIs = false,
//   showDownload = false,
//   processingHeading = 'Processing',
//   processingText = '',
//   videoUrl,

const props = withDefaults(
  defineProps<{
    videoUrl: string
    isVideoProcessing?: boolean
    posterImage?: string
    showPlayIcon?: boolean
    displayAsIs?: boolean
    showDownload?: boolean
    processingText?: string
    processingHeading?: string
    videoPoster?: boolean
  }>(),
  {
    videoPoster: false,
  },
)

// Our S3 videos declare an H.264 level iOS refuses, and put moov after mdat —
// both make the element sit there forever on iPhone. See useIosVideoRepair.
const STALL_GRACE_MS = 6000

const onIos = isIos()

// The user asked for *this* url. Distinguishes a blob swapping in mid-attempt
// (resume) from the bound url changing underneath us (do not autoplay).
const playIntent = ref<boolean>(false)
const isPreparing = ref<boolean>(false)

const { playSrc, isRepairing, ensurePlayable, repairNow } = useIosVideoRepair(toRef(props, 'videoUrl'), {
  onEvicted: () => {
    // Our blob was revoked for another player. Fall back to the idle poster so
    // the card offers "play" again instead of rendering a dead src.
    isVideoPlayed.value = false
    isVideoPlaying.value = false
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
    if ((videoPlayer.value?.readyState ?? 0) >= HTMLMediaElement.HAVE_CURRENT_DATA) {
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

const handleError = async () => {
  // Off iOS an element error keeps reaching the browser untouched, exactly as
  // before this fix existed.
  if (!onIos) return
  clearStallWatch()
  // Gated on isVideoPlayed so a preload failure cannot make a list of cards
  // each download a whole video before anyone pressed play.
  if (!isVideoPlayed.value) return
  if (!(await repairNow())) isPreparing.value = false
}

// A new file was bound. Sibling players get a new url at the same moment, so
// this must never start playback, and must not probe or download either —
// only an explicit playVideo() may.
watch(
  () => props.videoUrl,
  () => {
    clearStallWatch()
    playIntent.value = false
    isPreparing.value = false
    isVideoPlaying.value = false
    // iOS only. The repaired blob was just released, so the element is back on
    // the raw url — leaving the native controls up would let a tap on the
    // native play button start it without ever going through playVideo(),
    // which is the only path that arms the repair. Dropping to the poster
    // makes our handler the sole entry point. Other platforms keep the
    // long-standing behaviour of holding controls across a url swap.
    if (!onIos) return
    isVideoPlayed.value = false
  },
)

// Resumes the attempt the user actually made once the repaired blob lands.
watch(playSrc, async () => {
  if (!playIntent.value) return
  await nextTick()
  videoPlayer.value?.play().catch(() => {})
  if (onIos) armStallWatch()
})

onMounted(() => {
  if (videoPlayer.value && !props.posterImage) {
    videoPlayer.value.addEventListener('loadedmetadata', loadVideoFrame)
  }
})

const computedPosterImage = computed(() => {
  return props.videoPoster ? props.posterImage || defaultImg : ''
})

onBeforeUnmount(() => {
  if (videoPlayer.value && !props.posterImage) {
    videoPlayer.value.removeEventListener('loadedmetadata', loadVideoFrame)
  }
  clearStallWatch()
})

const loadVideoFrame = () => {
  if (!videoPlayer.value) return
  // iOS only, and only while the user is mid-attempt: a repaired blob just
  // swapped in, and seeking then would drop them into the middle of the video.
  // Off iOS a blob never swaps in, so the seek runs unconditionally as before.
  if (onIos && playIntent.value) return
  videoPlayer.value.currentTime = 0.2
}

const playVideo = () => {
  // play() stays inside the tap so the element keeps its gesture unlock — the
  // repair paths below are async and would otherwise lose it.
  videoPlayer.value?.play().catch(() => {})
  if (!isVideoPlayed.value) {
    isVideoPlayed.value = true
  }
  playIntent.value = true
  if (onIos) {
    isPreparing.value = true
    armStallWatch()
    ensurePlayable()
  }
}
</script>
