<template>
  <div>
    <div class="mb-2 flex items-center gap-2">
      <span
        class="relative flex aspect-square w-10 items-center justify-center rounded-full bg-primary-500 cursor-pointer"
        @click="checkSpeakers"
      >
        <BaseIcon class="z-10 text-xl text-white ph-speaker-high" />
        <div
          class="absolute top-0 h-full w-full rounded-full bg-primary-500"
          :class="{ 'animate-ping': isPlaying }"
        />
      </span>
      <audio ref="audioPlayer" src="/mp3/check.mp3" preload="auto" />
      <span v-if="isPlaying && !hideText">{{ $t('If you hear anything, you are all set!') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{hideText?: boolean}>()
const audioPlayer = ref<HTMLAudioElement>()
const [isPlaying, togglePlaying] = useToggle()

const checkSpeakers = () => {
  if (!audioPlayer.value) return
  if (!audioPlayer.value?.paused) {
    togglePlaying()
    audioPlayer.value.pause()
    audioPlayer.value.currentTime = 0
  } else {
    audioPlayer.value.play()
    togglePlaying()
  }
}
</script>
