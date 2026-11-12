<template>
  <div>
    <div class="mb-2 flex items-center gap-2">
      <span
        class="relative flex aspect-square w-10 cursor-pointer items-center justify-center rounded-full bg-primary-500"
        @click="checkSpeakers"
      >
        <BaseIcon class="z-10 text-xl text-white ph-speaker-high" />
        <div class="absolute top-0 h-full w-full rounded-full bg-primary-500" :class="{ 'animate-ping': isPlaying }" />
      </span>
      <audio
        ref="audioPlayer"
        src="/mp3/check.mp3"
        preload="auto"
        @play="isPlaying = true"
        @pause="isPlaying = false"
        @ended="isPlaying = false"
      />
      <span v-if="isPlaying && !hideText">{{ $t('videoInterview.desktop.setup.audioHint') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ hideText?: boolean }>()
const audioPlayer = ref<HTMLAudioElement>()
// Follows the element's events, so the ping also stops when the tone ends by itself or is stopped from outside.
const isPlaying = ref(false)

const stop = () => {
  if (!audioPlayer.value) return
  audioPlayer.value.pause()
  audioPlayer.value.currentTime = 0
}

const checkSpeakers = () => {
  if (!audioPlayer.value) return
  if (!audioPlayer.value.paused) stop()
  else audioPlayer.value.play().catch(() => {})
}

defineExpose({ stop })
</script>
