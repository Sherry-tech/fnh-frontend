<template>
  <div class="relative h-full w-full">
    <div
      class="absolute bottom-0 left-0 right-0 top-0 z-[5] flex items-center justify-center"
      v-if="(showPlayIcon || true) && !isVideoPlayed && videoUrl"
    >
      <i class="iconify cursor-pointer text-4xl text-gray-300 shadow-md ph-play-fill" @click="playVideo" />
    </div>

    <div
      v-if="isVideoProcessing"
      class="bg-[rgba(0, 0, 0, 0.7)] absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center gap-2"
    >
      <div class="text-xl font-medium">{{ processingHeading || 'processing' }}</div>
      <div v-if="processingText" class="text-xs font-medium">{{ processingText }}</div>
    </div>

    <div class="h-full">
      <video
        class="hide-start-playback h-full w-full object-cover"
        :class="[displayAsIs ? '!object-contain' : '']"
        :src="videoUrl"
        :poster="computedPosterImage"
        playsinline
        ref="videoPlayer"
        @contextmenu="
          (e: any) => {
            e.preventDefault()
          }
        "
        preload="metadata"
        @pause="isVideoPlaying = false"
        disable-picture-in-picture
        :controls="isVideoPlayed"
        :controlslist="!showDownload ? 'nodownload' : ''"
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
})

const loadVideoFrame = () => {
  if (!videoPlayer.value) return
  videoPlayer.value.currentTime = 0.2
}

const playVideo = () => {
  videoPlayer.value?.play()
  if (!isVideoPlayed.value) {
    isVideoPlayed.value = true
  }
}
</script>
