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
      @play="syncPlaying"
      @pause="syncPlaying"
      @ended="syncPlaying"
      @emptied="syncPlaying"
    />
    <div class="absolute top-0 flex h-full w-full items-center justify-center">
      <BaseIcon v-if="!isPlaying" class="cursor-pointer text-5xl text-white ph-play-fill" @click="playVideo" />
      <BaseIcon v-else class="cursor-pointer text-5xl text-white ph-pause-fill" @click="pauseVideo" />
    </div>

    <div class="absolute bottom-0 z-20 h-16 w-full p-6">
      <BaseSlider
        v-model="sliderValues"
        class="z-10"
        :step="0.1"
        :max="maxSliderValue"
        range
        @click="handleSliderChange"
        @slideend="handleSliderChange"
      />
      <BaseSlider
        v-model="seekbarValue"
        :step="0.1"
        :max="maxSliderValue"
        pt:root="bg-transparent"
        pt:range="hidden"
        pt:handle="bg-transparent before:iconify before:ph-map-pin-simple-fill text-4xl text-secondary-500 -top-6"
        @change="handleSeekbarChange"
      />
      <div class="flex justify-between">
        <p class="text-center text-lg text-white">{{ timerFormat(sliderValues[0]) }}</p>
        <p class="text-center text-lg text-white">{{ timerFormat(sliderValues[1]) }}</p>
      </div>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { RecordedVideo } from '~/ts/types/jobcode.types'
import getBlobDuration from 'get-blob-duration'

const videoElement = ref<HTMLVideoElement>()

const props = defineProps<{
  video?: RecordedVideo
}>()

const { showWarning } = useMetruToast()

const sliderValues = ref([0, 0])
const maxSliderValue = ref(0)
const seekbarValue = ref(0)

const lastStartTime = ref(0)
const lastEndTime = ref(0)

// The icon follows the element, not the taps. The same <video> is reused for every answer, and a new src stops
// playback without a "pause" event (only "emptied"); a video that plays to its end stops by itself. A flag set
// on tap stayed "playing" in both cases, so the next answer showed the pause icon and needed two taps.
const isPlaying = ref(false)
const syncPlaying = () => {
  const el = videoElement.value
  isPlaying.value = !!el && !el.paused && !el.ended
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

const handleSliderChange = () => {
  const start = sliderValues.value[0]
  const end = sliderValues.value[1]
  const diff = end - start
  // console.log(start, end, diff, maxSliderValue.value)
  if (diff < 10) {
    showWarning({ message: 'The video should be of minimum 10 seconds' })

    if (start !== 0) {
      // const adjustStart = start - (10 - diff)
      const adjustStart = end - 10
      sliderValues.value = [adjustStart, end]
    }
    if (end !== maxSliderValue.value) {
      // const adjustEnd = end + (10 - diff)
      const max = maxSliderValue.value
      const adjustEnd = start + 10
      sliderValues.value = [start, adjustEnd > max ? max : adjustEnd]
    }
  }
  if (videoElement.value) videoElement.value.currentTime = sliderValues.value[0]
}

const handleSeekbarChange = () => {
  if (!videoElement.value) return
  videoElement.value.currentTime = seekbarValue.value
}

const croppedListener = () => {
  if (!videoElement.value) return
  seekbarValue.value = videoElement.value?.currentTime
  const end = sliderValues.value[1]
  if (end > 0 && videoElement.value.currentTime >= end) {
    pauseVideo()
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
