<template>
  <img
    v-if="!job.jobReelLink && job.thumbNailLink"
    :src="job.thumbNailLink"
    class="h-full w-full rounded-lg"
    :class="cover ? 'object-cover' : 'object-contain'"
  />
  <img
    v-if="!job.jobReelLink && !job.thumbNailLink"
    :src="weAreHiringImg"
    class="h-full w-full rounded-lg"
    :class="cover ? 'object-cover' : 'object-contain'"
  />
  <BaseVideoPlayer v-if="job.jobReelLink" :videoUrl="job.jobReelLink" showPlayIcon posterImage=" " />
</template>

<script setup lang="ts">
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import type { AppliedJob, JobAdDetail, SearchResult } from '~/ts/types/job.types'
defineProps<{
  job: SearchResult | AppliedJob | JobAdDetail['JobAd'][0]
  // Opt-in: only the result cards give the media a fixed box to fill. Elsewhere
  // (job-ad detail) the box is content-sized, so cropping would be wrong.
  cover?: boolean
}>()
</script>
