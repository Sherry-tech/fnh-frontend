<template>
  <div
    class="fit-content group relative aspect-video cursor-pointer overflow-hidden bg-black md:mr-4 md:mt-3 md:max-w-[280px] md:rounded-lg lg:rounded-t-xl xl:mb-4 xl:mt-4 xl:flex xl:w-[480px] xl:max-w-none"
    @contextmenu.prevent=""
    @click="!isPlaying ? playVideo() : null"
  >
    <!-- BOOKMARKED INDICATOR -->
    <div
      v-if="isBookmark"
      class="absolute right-4 top-4 z-10 cursor-pointer lg:hidden"
      @click="removeBookmark(job._id.$oid)"
    >
      <i class="pi pi-bookmark-fill text-xl text-secondary-500" />
    </div>
    <div
      v-if="!isPlaying"
      class="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transform cursor-pointer opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      @click="playVideo"
    >
      <i class="pi pi-play-circle text-[48px] text-white opacity-70 hover:opacity-100" />
    </div>
    <!-- video component // TODO search and discuss a few video lib? // TODO replace fallback url  -->
    <video
      ref="videoElement"
      :src="job.jobReelLink || 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'"
      class="brightness-90"
      :poster="getPosterUrl(job)"
      alt="job-video"
      controlsList="nodownload"
      :controls="isPlaying"
      @play="handlePlay"
      @pause="handlePause"
      @contextmenu.prevent=""
    />
  </div>
</template>

<script setup lang="ts">
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

defineProps<{
  job: SearchResult | AppliedJob
  isBookmark: boolean
  removeBookmark: (jobId: string) => void
}>()

const videoElement = ref<HTMLVideoElement | null>(null)
const isPlaying = ref(false)

const playVideo = () => {
  if (!videoElement.value || isPlaying.value) return
  videoElement.value.play()
}

const handlePlay = () => {
  if (!videoElement.value) return
  isPlaying.value = true
}

const handlePause = () => {
  if (!videoElement.value) return
  isPlaying.value = false
}
</script>

<style>
.fit-content {
  height: fit-content;
}
.p-accordioncontent-content {
  border-style: none !important;
}
</style>
