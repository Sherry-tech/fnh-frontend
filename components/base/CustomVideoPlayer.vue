<template>
  <div :class="['relative h-full w-full', customStyles]">
    <div
      class="absolute bottom-0 left-0 right-0 top-0 z-[5] flex items-center justify-center"
      v-if="showPlayIcon && !isVideoPlayed && videoUrl"
    >
      <i class="iconify cursor-pointer text-4xl text-white ph-play-fill" @click="playVideo" />
    </div>

    <div class="h-full" v-if="videoUrl">
      <video
        class="hide-start-playback h-full w-full object-cover"
        :class="[displayAsIs ? 'object-contain' : '']"
        :src="videoUrl"
        :poster="posterImage"
        webkit-playsinline
        preload="metadata"
        playsinline
        ref="videoPlayer"
        @contextmenu="
          e => {
            e.preventDefault()
          }
        "
        @pause="isVideoPlaying = false"
        disable-picture-in-picture
        @ended="handleVideoEnd"
        @timeupdate="updateBar"
      />
    </div>
    <div class="absolute bottom-[10%] left-0 right-0 flex items-center justify-center" v-if="isVideoPlayed">
      <div class="flex w-[80%] items-center justify-center gap-5">
        <div>
          <i v-if="isVideoPaused" @click="play" class="iconify cursor-pointer text-2xl text-white ph-play-fill"></i>
          <i v-else class="iconify cursor-pointer text-2xl text-white prime-pause" @click="pause"></i>
        </div>
        <div class="flex-1" @mousedown="pause" @mouseup="play" @touchstart="pause" @touchend="play">
          <BaseSlider v-model="sliderVal" @change="handleTimeChange" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const isVideoPlaying = ref<boolean>(false)
const isVideoPlayed = ref<boolean>(false)
const sliderVal = ref<number>(0)
const isVideoPaused = ref<boolean>(false)
const videoPlayer = ref<HTMLMediaElement | null>(null)

const {
  showPlayIcon = true,
  displayAsIs = false,
  videoUrl,
  customStyles,
} = defineProps<{
  videoUrl?: string
  isVideoProcessing?: boolean
  posterImage?: string
  showPlayIcon?: boolean
  displayAsIs?: boolean
  showDownload?: boolean
  processingText?: string
  processingHeading?: string
  customStyles?: string
}>()

const playVideo = () => {
  videoPlayer.value?.play()
  if (!isVideoPlayed.value) {
    isVideoPlayed.value = true
  }
}

const play = () => {
  videoPlayer.value?.play()
  isVideoPaused.value = false
}

const pause = () => {
  videoPlayer.value?.pause()
  isVideoPaused.value = true
}

const handleTimeChange = (val: number) => {
  if (!isVideoPaused.value) {
    pause()
  }
  videoPlayer.value!.currentTime = (val / 100) * videoPlayer.value!.duration
  play()
}

const updateBar = () => {
  const percentage = Math.floor((100 / videoPlayer.value!.duration) * videoPlayer.value!.currentTime)
  sliderVal.value = percentage
}

const handleVideoEnd = () => {
  videoPlayer.value!.currentTime = 0
  pause()
}
</script>
