<template>
  <div class="h-full w-full">
    <video
      ref="videoElement"
      class="h-full min-h-96 w-full -scale-x-100 rounded-xl bg-primary-500 object-cover"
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
    />
    <div class="absolute top-0 flex h-full w-full items-center justify-center">
      <BaseIcon v-if="!isPlaying" class="cursor-pointer text-5xl text-white ph-play-fill" @click="playVideo" />
      <BaseIcon v-else class="cursor-pointer text-5xl text-white ph-pause-fill" @click="pauseVideo" />
    </div>

    <div class="absolute bottom-0 h-10 w-full p-6">
      <BaseSlider v-model="sliderValues" :step="1" :max="maxSliderValue" range @slideend="handleSliderChange" />
      <BaseSlider
        v-model="seekbarValue"
        :step="1"
        :max="maxSliderValue"
        pt:root="bg-transparent"
        pt:range="hidden"
        pt:handle="bg-transparent before:iconify before:ph-map-pin-simple-fill text-4xl text-secondary-500 -top-6"
        @change="handleSeekbarChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RecordedVideo } from '~/ts/types/jobcode.types'
import getBlobDuration from 'get-blob-duration'

const videoElement = ref<HTMLVideoElement>()

const props = defineProps<{
  video?: RecordedVideo
}>()

const { saveInterviewTrackData } = useJobcodeStore()

const [isPlaying, toggleIsPlaying] = useToggle()
const { showError } = useMetruToast()

const sliderValues = ref([0, 0])
const maxSliderValue = ref(0)
const seekbarValue = ref(0)

const lastStartTime = ref(0)
const lastEndTime = ref(0)

const playVideo = () => {
  if (!videoElement.value) return
  toggleIsPlaying(true)
  videoElement.value?.play()
}

const pauseVideo = () => {
  if (!videoElement.value) return
  toggleIsPlaying(false)
  videoElement.value?.pause()
}

const handleSliderChange = () => {
  const start = sliderValues.value[0]
  const end = sliderValues.value[1]
  const diff = end - start
  if (diff < 10) {
    showError({ message: 'The video should be of minimum 10 seconds' })

    if (start > 0) {
      sliderValues.value = [start - (10 - diff), end]
    }
    if (end < maxSliderValue.value) {
      sliderValues.value = [start, end + (10 - diff)]
    }
    if (videoElement.value) videoElement.value.currentTime = sliderValues.value[0]
  }
}

const handleSeekbarChange = () => {
  if (!videoElement.value?.currentTime) return
  videoElement.value.currentTime = seekbarValue.value
}

const croppedListener = () => {
  if (!videoElement.value?.currentTime) return
  seekbarValue.value = Math.round(videoElement.value?.currentTime)
  if (videoElement.value.currentTime >= sliderValues.value[1]) {
    pauseVideo()
  }
}

const setRange = async () => {
  if (!props.video?.videoFile) return
  const videoDuration = await getBlobDuration(props.video.videoFile)
  maxSliderValue.value = videoDuration

  const { trimStartTime, trimEndTime, isTrimmed } = props.video

  if (isTrimmed && trimStartTime && trimEndTime) sliderValues.value = [trimStartTime, trimEndTime]
  else sliderValues.value = [0, videoDuration]

  lastStartTime.value = sliderValues.value[0]
  lastEndTime.value = sliderValues.value[1]

  videoElement.value?.addEventListener('timeupdate', croppedListener)
}

watchEffect(() => {
  if (props.video) setRange()
})

onMounted(() => {
  saveInterviewTrackData({
    opt: 'redos',
    questions: [],
    interviewState: 'T',
  })
})

defineExpose({
  sliderValues,
  videoDuration: maxSliderValue
})
</script>
