<!-- eslint-disable vue/no-v-html -->
<template>
  <div class="flex flex-col gap-2 border-red-100">
    <!-- LOCATION -->
    <JobSearchDetail :detail="job.jobLocation" icon="pi-map-marker" />
    <!-- TIME -->
    <JobSearchDetail :detail="translateValue(job.employmentType)" icon="pi-calendar-clock" />
    <!-- BUSINESS TYPE -->
    <JobSearchDetail :detail="job.businessType.map(translateValue).join(', ')" icon="pi-building" />
    <!-- DESCRIPTION -->
    <BaseAccordion
      expandIcon="pi pi-chevron-up text-secondary-500 mr-1"
      collapseIcon="pi pi-chevron-down text-secondary-500 mr-1"
    >
      <BaseAccordionPanel :value="`${index}`">
        <BaseAccordionHeader>
          <p class="ml-8 font-medium text-secondary-500 underline">{{ $t('global.company.jobDescription') }}</p>
        </BaseAccordionHeader>
        <BaseAccordionContent pt:content:class="border-none">
          <div class="pb-2">
            <p class="mb-4" v-html="job.taskDescription" />
            <div class="flex justify-end lg:gap-10">
              <p class="text-secondary-500 underline">
                <NuxtLink :to="`/job/${job.bookingId}/${job.companyId.$oid}`">
                  <i class="pi pi-arrow-up-right mr-2 text-sm text-secondary-500" />
                  {{ $t('global.general.moreInfo') }}
                </NuxtLink>
              </p>
              <!-- <p class="hidden text-secondary-500 underline xl:block">
                <NuxtLink to="/jobs">
                  <i class="pi pi-envelope mr-2 text-sm text-secondary-500" />
                  {{ $t('global.candidate.sendApplication') }}
                </NuxtLink>
              </p>
              <p class="hidden text-secondary-500 underline xl:block">
                <NuxtLink to="/jobs">
                  <i class="pi pi-video mr-2 text-sm text-secondary-500" />
                  {{ $t('global.general.videoInterview') }}
                </NuxtLink>
              </p> -->
            </div>
          </div>
        </BaseAccordionContent>
      </BaseAccordionPanel>
    </BaseAccordion>
  </div>
</template>

<script setup lang="ts">
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

defineProps<{
  job: SearchResult | AppliedJob
  index: number
}>()

// Employment type and industry arrive as the stored English values; the locale files carry them as
// root-level keys (employmentTypes.json, industryList.json). Unknown values are shown as they are.
const { t, te } = useI18n()
const translateValue = (value?: string) => (value && te(value) ? t(value) : value)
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
