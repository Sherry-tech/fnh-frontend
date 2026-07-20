<template>
  <div class="relative h-full w-full overflow-hidden rounded-lg border">
    <div
      v-if="!isVideoPlayed"
      class="absolute left-0 top-0 z-10 flex h-full w-full items-center justify-center bg-cover bg-center"
      :style="{ 'background-image': `url(${posterImg})` }"
    >
      <BaseIcon v-if="src" class="cursor-pointer text-4xl text-white ph-play-fill" @click="playVideo" />
    </div>
    <video
      v-if="src"
      ref="videoRef"
      class="hide-start-playback h-full w-full object-contain"
      :src="src"
      :poster="poster"
      preload="metadata"
      disablepictureinpicture=""
      playsinline
      controlslist="nodownload"
      :controls="isVideoPlayed"
      @pause="handlePause"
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

const videoRef = ref<HTMLVideoElement>()
const isPlaying = ref(false)
const isVideoPlayed = ref<boolean>(false)

onMounted(() => {
  if (videoRef.value) {
    videoRef.value.addEventListener('loadedmetadata', metadataLoaded)
  }
})

onBeforeUnmount(() => {
  if (videoRef.value) {
    videoRef.value.removeEventListener('loadedmetadata', metadataLoaded)
  }
})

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
  videoRef.value.play()
  videoRef.value.controls = true
  isPlaying.value = true
}

const metadataLoaded = () => {
  if (!videoRef.value) return
  if (props.src && !props.poster) videoRef.value.currentTime = 0.5
}

const handlePause = () => {
  if (!videoRef.value) return

  isPlaying.value = false
}
</script>
