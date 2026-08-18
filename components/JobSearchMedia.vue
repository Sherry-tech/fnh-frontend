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
  <BaseVideoPlayer
    v-if="job.jobReelLink"
    :videoUrl="job.jobReelLink"
    :displayAsIs="!cover"
    showPlayIcon
    posterImage=" "
  />
</template>

<script setup lang="ts">
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import type { AppliedJob, JobAdDetail, SearchResult } from '~/ts/types/job.types'
defineProps<{
  job: SearchResult | AppliedJob | JobAdDetail['JobAd'][0]
  // Opt-in: only the result cards want the media cropped to fill their thumbnail
  // box. Without it both branches letterbox instead — the job-ad detail frames a
  // reel at 16:9, and portrait reels would otherwise be cropped down to a face.
  cover?: boolean
}>()
</script>
