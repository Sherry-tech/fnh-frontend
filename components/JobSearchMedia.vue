<template>
  <img v-if="!job.jobReelLink && job.thumbNailLink" :src="job.thumbNailLink" class="h-full w-full object-contain rounded-lg" />
  <img v-if="!job.jobReelLink && !job.thumbNailLink" :src="weAreHiringImg" class="h-full w-full object-contain rounded-lg" />
  <BaseVideoPlayer v-if="job.jobReelLink" :videoUrl="job.jobReelLink" showPlayIcon />
</template>

<script setup lang="ts">
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import type { AppliedJob, JobAdDetail, SearchResult } from '~/ts/types/job.types'
const props = defineProps<{
  job: SearchResult | AppliedJob | JobAdDetail['JobAd'][0]
}>()
</script>
