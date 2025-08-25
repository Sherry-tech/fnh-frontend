<template>
  <img
    v-if="!job.jobReelLink && job.thumbNailLink"
    :src="job.thumbNailLink"
    class="h-full w-full rounded-lg object-contain"
  />
  <img
    v-if="!job.jobReelLink && !job.thumbNailLink"
    :src="weAreHiringImg"
    class="h-full w-full rounded-lg object-contain"
  />
  <BaseVideoPlayer v-if="job.jobReelLink" :videoUrl="job.jobReelLink" showPlayIcon posterImage=" " />
</template>

<script setup lang="ts">
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import type { AppliedJob, JobAdDetail, SearchResult } from '~/ts/types/job.types'
const props = defineProps<{
  job: SearchResult | AppliedJob | JobAdDetail['JobAd'][0]
}>()
</script>
