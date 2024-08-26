<template>
  <div class="relative h-full w-full overflow-hidden rounded-lg border">
    <div
      v-if="!isPlaying"
      class="absolute left-0 top-0 flex h-full w-full items-center justify-center z-10 bg-cover bg-center"
      :style="{ 'background-image': `url(${poster || defaultImg})` }"
    >
      <BaseIcon v-if="src" class="ph-play-fill cursor-pointer text-4xl text-white" @click="playVideo" />
    </div>
    <video
      v-if="src"
      ref="videoRef"
      class="h-full w-full object-contain"
      :src="src"
      :poster="poster"
      preload="metadata"
      disablepictureinpicture=""
      playsinline
      controlslist="nodownload"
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
defineProps<{
  poster?: string
  src?: string
}>()

const videoRef = ref<HTMLVideoElement>()
const isPlaying = ref(false)

const playVideo = () => {
  if (!videoRef.value) return
  videoRef.value.play()
  videoRef.value.controls = true
  isPlaying.value = true
}

const handlePause = () => {
  if (!videoRef.value) return
  videoRef.value.controls = false
  isPlaying.value = false
}
</script>
