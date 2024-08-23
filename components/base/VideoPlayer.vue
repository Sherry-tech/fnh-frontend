<template>
  <div class="relative h-full w-full">
    <div
      class="absolute bottom-0 left-0 right-0 top-0 z-[5] flex items-center justify-center"
      v-if="showPlayIcon && !isVideoPlayed && videoUrl"
    >
      <i class="pi pi-play-circle cursor-pointer text-5xl text-white" @click="playVideo" />
    </div>

    <div
      v-if="isVideoProcessing"
      class="bg-[rgba(0, 0, 0, 0.7)] absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center gap-2"
    >
      <div class="text-xl font-medium">{{ processingHeading }}</div>
      <div v-if="processingText" class="text-xs font-medium">{{ processingText }}</div>
    </div>

    <div class="h-full" v-if="videoUrl">
      <video
        class="h-full w-full object-cover"
        :class="[displayAsIs ? 'object-contain' : '']"
        :src="videoUrl"
        :poster="posterImage"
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
const isVideoPlaying = ref<boolean>(false)
const isVideoPlayed = ref<boolean>(false)
const videoPlayer = ref<HTMLMediaElement | null>(null)

// onMounted(() => {
//   videoPlayer.value?.addEventListener('seeking', () => {
//     console.log('seeking: ', seeking.value)
//     seeking.value = true
//   })

//   videoPlayer.value?.addEventListener('seeked', () => {
//     if (seeking.value) seeking.value = false
//   })
// })

// onUnmounted(() => {
//   videoPlayer.value?.removeEventListener('seeking', () => {
//     if (!seeking.value) seeking.value = true
//   })
//   videoPlayer.value?.removeEventListener('seeked', () => {
//     if (seeking.value) seeking.value = false
//   })
// })

const {
  isVideoProcessing = false,
  showPlayIcon = true,
  displayAsIs = false,
  showDownload = false,
  processingHeading = 'Processing',
  processingText = '',
  videoUrl,
} = defineProps<{
  videoUrl: string
  isVideoProcessing?: boolean
  posterImage?: string
  showPlayIcon?: boolean
  displayAsIs?: boolean
  showDownload?: boolean
  processingText?: string
  processingHeading?: string
}>()

const playVideo = () => {
  videoPlayer.value?.play()
  if (!isVideoPlayed.value) {
    isVideoPlayed.value = true
  }
}
</script>
