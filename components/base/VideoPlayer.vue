<template>
  <div class="relative h-full w-full">
    <div
      class="absolute bottom-0 left-0 right-0 top-0 z-[5] flex items-center justify-center"
      v-if="(showPlayIcon || true) && !isVideoPlayed && videoUrl"
    >
      <i class="iconify cursor-pointer text-4xl text-white ph-play-fill" @click="playVideo" />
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
        class="h-full w-full object-cover"
        :class="[displayAsIs ? '!object-contain' : '']"
        :src="videoUrl"
        :poster="posterImage || defaultImg"
        playsinline
        ref="videoPlayer"
        @contextmenu="
          e => {
            e.preventDefault()
          }
        "
        @pause="isVideoPlaying = false"
        disable-picture-in-picture
        :controls="isVideoPlayed"
        :controlslist="!showDownload ? 'nodownload' : ''"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import defaultImg from '../../public/user/default-pic.png'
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
const props = defineProps<{
  videoUrl: string
  isVideoProcessing?: boolean
  posterImage?: string
  showPlayIcon?: boolean
  displayAsIs?: boolean
  showDownload?: boolean
  processingText?: string
  processingHeading?: string
}>()

watch(
  () => props.videoUrl,
  (newValue, oldValue) => {
    console.log(`url changed from ${oldValue} to ${newValue}`)
    // You can call a function here
  },
)

const playVideo = () => {
  videoPlayer.value?.play()
  if (!isVideoPlayed.value) {
    isVideoPlayed.value = true
  }
}
</script>
