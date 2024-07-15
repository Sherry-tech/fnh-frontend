<!-- eslint-disable vue/no-v-html -->
<template>
  <div>
    <div v-if="pageState === 'loading'" class="m-0 mx-auto mb-16 max-w-6xl">
      <PrimeProgressSpinner style="width: 32px; height: 32px" strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="m-0 mx-auto mb-16 max-w-6xl">
      {{ $t('global.error.noData') }}
    </div>
    <!-- TAB MENU -->
    <div class="sticky top-0 z-[9999] mx-auto max-w-6xl shadow-sm md:mb-8">
      <PrimeTabMenu v-model:activeIndex="active" :model="tabItems" />
    </div>
    <!-- JOB SEARCH RESULTS -->
    <div
      v-if="pageState === 'ready' && jobResults.length && active === 0"
      class="mx-auto max-w-[420px] lg:max-w-[1080px]"
    >
      <JobsearchResults
        :results="jobResults"
        :marked-jobs="markedJobs"
        :remove-bookmark="removeBookmark"
        :add-to-bookmarks="addToBookmarks"
      />
    </div>
    <!-- BOOKMARKED JOBS -->
    <div v-if="pageState === 'ready' && active === 1" class="mx-auto max-w-[420px] lg:max-w-[1080px]">
      <JobsearchResults
        :results="markedJobs"
        :marked-jobs="markedJobs"
        :remove-bookmark="removeBookmark"
        :add-to-bookmarks="addToBookmarks"
      />
    </div>
    <!-- APPLIED JOBS -->
    <div v-if="pageState === 'ready' && active === 2" class="mx-auto max-w-[420px] lg:max-w-[1080px]">
      <JobsearchResults
        :results="appliedJobs"
        :marked-jobs="markedJobs"
        :remove-bookmark="removeBookmark"
        :add-to-bookmarks="addToBookmarks"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { PageState } from '~/ts/types/general.types'
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'

// TODO idea: allow only 1 video to play at a time
// TODO idea: stop playing video when it is out of viewport
// TODO V1 conditional showApplyButtons needed?
// TODO V! this.$router.push(`/job/${item.bookingId}/${item.companyId}/${window.btoa(item.hasJobCode)}`)

definePageMeta({
  layout: 'default',
})

const { t } = useI18n()
const { getOpenJobs } = useJobStore()

const pageState = ref<PageState>('loading')

const jobResults = ref<SearchResult[]>([])
const markedJobs = ref<AppliedJob[]>([])
const appliedJobs = ref<AppliedJob[]>([])

const active = ref(0)
const tabItems = ref<MenuItem[]>([
  {
    label: t('global.general.jobSearch'),
    icon: 'pi pi-fw pi-search lg:text-lg',
    command: () => {
      console.log('Job Search')
    },
    class: 'min-w-[fit-content] lg:text-xl',
  },
  {
    label: t('global.general.bookmark', 0),
    icon: 'pi pi-fw pi-bookmark lg:text-lg',
    command: () => {
      console.log('Bookmarks')
    },
    class: 'min-w-[fit-content] lg:text-xl',
  },
  {
    label: t('global.general.applications', 0),
    icon: 'pi pi-fw pi-list lg:text-lg',
    command: () => {
      console.log('Applications')
    },
    class: 'min-w-[fit-content] lg:text-xl',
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
    jobResults.value = allJobs.SearchResult
    markedJobs.value = allJobs.Marked
    appliedJobs.value = allJobs.Applied
    tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
    tabItems.value[2].label = t('global.general.applications', appliedJobs.value.length)
  } catch (e) {
    console.error('Error fetching data: ', e)
    pageState.value = 'error'
  }
})
</script>
