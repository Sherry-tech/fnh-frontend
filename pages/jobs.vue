<!-- eslint-disable vue/no-v-html -->
<template>
  <div>
    <div v-if="pageState === 'loading'" class="m-0 mx-auto mb-16 max-w-6xl">
      <PrimeProgressSpinner style="width: 32px; height: 32px" strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="m-0 mx-auto mb-16 max-w-6xl">
      {{ $t('global.error.noData') }}
    </div>
    <PrimeTabs value="0" scrollable>
      <PrimeTabList>
        <PrimeTab
          v-for="(item, index) in tabItems"
          :key="item.label"
          :value="`${index}`"
          class="min-w-[fit-content] lg:text-xl"
        >
          <i :class="item.icon" />
          <span>{{ item.label }}</span>
        </PrimeTab>
      </PrimeTabList>
      <PrimeTabPanels>
        <PrimeTabPanel value="0">
          <div v-if="pageState === 'ready' && jobResults.length" class="mx-auto max-w-[420px] lg:w-full lg:max-w-none xl:max-w-[1080px]">
            <JobsearchResults
              :results="jobResults"
              :marked-jobs="markedJobs"
              :remove-bookmark="removeBookmark"
              :add-to-bookmarks="addToBookmarks"
            />
          </div>
        </PrimeTabPanel>
        <PrimeTabPanel value="1">
          <div v-if="pageState === 'ready'" class="mx-auto max-w-[420px] lg:w-full lg:max-w-none xl:max-w-[1080px]">
            <JobsearchResults
              :results="markedJobs"
              :marked-jobs="markedJobs"
              :remove-bookmark="removeBookmark"
              :add-to-bookmarks="addToBookmarks"
            />
          </div>
        </PrimeTabPanel>
        <PrimeTabPanel value="2">
          <div v-if="pageState === 'ready'" class="mx-auto max-w-[420px] lg:w-full lg:max-w-none xl:max-w-[1080px]">
            <JobsearchResults
              :results="appliedJobs"
              :marked-jobs="markedJobs"
              :remove-bookmark="removeBookmark"
              :add-to-bookmarks="addToBookmarks"
            />
          </div>
        </PrimeTabPanel>
      </PrimeTabPanels>
    </PrimeTabs>
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { PageState } from '~/ts/types/general.types'
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

// TODO idea: allow only 1 video to play at a time
// TODO stop playing video when it is out of viewport
// TODO V1 conditional showApplyButtons needed?
// TODO V! this.$router.push(`/job/${item.bookingId}/${item.companyId}/${window.btoa(item.hasJobCode)}`)

definePageMeta({
  layout: 'candidate-layout',
})

const { t } = useI18n()
const { getOpenJobs } = useJobStore()

const pageState = ref<PageState>('loading')

const jobsCount = ref(0)
const jobResults = ref<SearchResult[]>([])
const markedJobs = ref<AppliedJob[]>([])
const appliedJobs = ref<AppliedJob[]>([])

const tabItems = ref<MenuItem[]>([
  {
    label: t('global.general.jobs', jobsCount.value),
    icon: 'pi pi-fw pi-search lg:text-lg mr-2',
  },
  {
    label: t('global.general.bookmark', 0),
    icon: 'pi pi-fw pi-bookmark lg:text-lg mr-2',
  },
  {
    label: t('global.general.applications', 0),
    icon: 'pi pi-fw pi-list lg:text-lg mr-2',
  },
])

const addToBookmarks = (job: SearchResult | AppliedJob) => {
  // TODO update DB
  markedJobs.value.push(job)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
}
const removeBookmark = (jobId: string) => {
  // TODO update DB
  const index = markedJobs.value.findIndex(job => job._id.$oid === jobId)
  if (index > -1) markedJobs.value.splice(index, 1)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
}

onMounted(async () => {
  try {
    const allJobs = await getOpenJobs({ page: 1, count: 10 })
    if (!allJobs) {
      pageState.value = 'error'
      return console.error('No jobs found')
    }
    console.log({ allJobs })
    pageState.value = 'ready'
    jobsCount.value = allJobs.Count[0].count
    jobResults.value = allJobs.SearchResult
    markedJobs.value = allJobs.Marked
    appliedJobs.value = allJobs.Applied
    tabItems.value[0].label = t('global.general.jobs', jobsCount.value)
    tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
    tabItems.value[2].label = t('global.general.applications', appliedJobs.value.length)
  } catch (e) {
    console.error('Error fetching data: ', e)
    pageState.value = 'error'
  }
})
</script>

<style>
.p-tablist-tab-list {
  @apply md:mb-6 lg:rounded-lg md:pl-2 xl:max-w-[1080px] mx-auto;
}
.p-tab {
  @apply bg-transparent border-t-0 border-b-2;
}
.p-tab-active {
  @apply border-t-0 border-b-primary-500
}
.p-tabpanels {
  @apply bg-transparent p-0;
}
</style>
