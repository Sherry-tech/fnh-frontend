<template>
  <div class="relative aspect-video max-w-full overflow-hidden bg-black">
    <!-- BOOKMARKED INDICATOR -->
    <div v-if="isBookmark" class="absolute right-4 top-4 z-10 cursor-pointer" @click="removeBookmark(job._id.$oid)">
      <i class="pi pi-bookmark-fill text-xl text-secondary-500" />
    </div>
    <!-- video component // TODO search and discuss a few video lib? // TODO replace fallback url  -->
    <video
      ref="videoElement"
      :src="job.jobReelLink || 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'"
      controls
      class="h-full w-full object-contain brightness-90"
      :poster="getPosterUrl(job)"
      alt="job-video"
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

const videoElement = ref(null)
</script>
