<template>
  <div class="relative">
    <div
      class="absolute bottom-0 left-0 right-0 top-0 z-[5] flex items-center justify-center"
      v-if="showPlayIcon && !isVideoPlaying && videoUrl"
    >
      <i class="pi pi-play text-2xl" @click="playVideo" />
    </div>

    <div
      v-else-if="isVideoProcessing"
      class="bg-[rgba(0, 0, 0, 0.7)] absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center gap-2"
    >
      <div class="text-xl font-medium">{{ processingHeading }}</div>
      <div v-if="processingText" class="text-xs font-medium">{{ processingText }}</div>
    </div>

    <div class="h-full w-full" v-else-if="videoUrl">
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
        :controlslist="!showDownload ? 'nodownload' : ''"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const isVideoPlaying = ref<boolean>(false)
const videoPlayer = ref<HTMLMediaElement | null>(null)

const {
  isVideoProcessing = false,
  showPlayIcon = true,
  displayAsIs = false,
  showDownload = false,
  processingHeading = 'Processing',
  processingText = '',
} = defineProps<{
  videoUrl: string
  isVideoProcessing: boolean
  posterImage?: string
  showPlayIcon?: boolean
  displayAsIs?: boolean
  showDownload?: boolean
  processingText?: string
  processingHeading?: string
}>()

const playVideo = () => {
  videoPlayer.value?.play()
  isVideoPlaying.value = true
}
</script>
