<template>
  <div class="ml-2 cursor-pointer hover:text-secondary-500" @click="navToJobAdPage">
    <!-- Job title -->
    <h1 class="custom-line-height mb-1 line-clamp-2 max-h-[36px] overflow-hidden font-bold lg:text-lg">
      {{ job.jobTitle }}
    </h1>
    <!-- Company name and job published time -->
    <p class="text-xs text-gray-500 lg:text-sm">
      <span>{{ job.Company[0].compName }}</span>
      <!-- Bullet separator -->
      <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
      <span>{{ $t('global.general.views', job.jobAdViewCount) }}</span>
      <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
      <span>{{ getTimeAgo(job.createdDate.$date) }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

defineProps<{
  job: SearchResult | AppliedJob
}>()

const navToJobAdPage = () => {
  console.log('Navigate to job ad page')
}
</script>

<style scoped>
.custom-line-height {
  line-height: 1.2;
}
</style>
