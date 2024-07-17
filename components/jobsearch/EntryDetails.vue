<!-- eslint-disable vue/no-v-html -->
<template>
  <div class="flex flex-col gap-2 p-2">
    <!-- LOCATION -->
    <JobsearchDetail :detail="job.jobLocation" icon="pi-map-marker" />
    <!-- TIME -->
    <JobsearchDetail :detail="job.employmentType" icon="pi-calendar-clock" />
    <!-- BUSINESS TYPE -->
    <JobsearchDetail :detail="job.businessType.join(', ')" icon="pi-building" />
    <!-- DESCRIPTION -->
    <PrimeAccordion
      expandIcon="pi pi-chevron-down text-secondary-500 mr-1"
      collapseIcon="pi pi-chevron-up text-secondary-500 mr-1"
    >
      <PrimeAccordionPanel :value="`${index}`">
        <PrimeAccordionHeader>
          <p class="ml-6 font-medium text-secondary-500 underline">{{ $t('global.company.jobDescription') }}</p>
        </PrimeAccordionHeader>
        <PrimeAccordionContent>
          <div class="pb-2">
            <p class="mb-4" v-html="job.taskDescription" />
            <div class="flex justify-end lg:gap-10">
              <p class="text-secondary-500 underline hidden lg:block">
                <NuxtLink to="/jobs">
                  {{ $t('global.candidate.sendApplication') }}
                  <i class="pi pi-envelope ml-2 text-sm text-secondary-500" />
                </NuxtLink>
              </p>
              <p class="text-secondary-500 underline hidden lg:block">
                <NuxtLink to="/jobs">
                  {{ $t('global.general.videoInterview') }}
                  <i class="pi pi-video ml-2 text-sm text-secondary-500" />
                </NuxtLink>
              </p>
              <p class="text-secondary-500 underline">
                <NuxtLink to="/jobs">
                  {{ $t('global.general.moreInfo') }}
                  <i class="pi pi-arrow-right ml-2 text-sm text-secondary-500" />
                </NuxtLink>
              </p>
            </div>
          </div>
        </PrimeAccordionContent>
      </PrimeAccordionPanel>
    </PrimeAccordion>
  </div>
</template>

<script setup lang="ts">
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

defineProps<{
  job: SearchResult | AppliedJob
  index: number
}>()
</script>

<style scoped>
.p-accordion {
  @apply m-0 mb-2 border-none bg-transparent p-0;
}
.p-accordionpanel {
  @apply m-0 border-none bg-transparent p-0;
}
.p-accordionheader {
  @apply m-0 flex flex-row-reverse justify-end border-none bg-transparent p-0 pl-4;
}
</style>
