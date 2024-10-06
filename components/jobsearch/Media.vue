<template>
  <div
    class="md:mb-3 md:mr-4 md:mt-3 md:max-w-[280px] md:rounded-lg xl:mb-4 xl:mt-4 xl:flex xl:w-[480px] xl:max-w-none"
  >
    <img v-if="!job.jobReelLink && job.thumbNailLink" :src="job.thumbNailLink" class="object-cover" />
    <img v-if="!job.jobReelLink && !job.thumbNailLink" :src="weAreHiringImg" class="object-cover" />
    <BaseVideoPlayer v-if="job.jobReelLink" :videoUrl="job.jobReelLink" showPlayIcon />
  </div>
</template>

<script setup lang="ts">
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
const props = defineProps<{
  job: SearchResult | AppliedJob
}>()
</script>
