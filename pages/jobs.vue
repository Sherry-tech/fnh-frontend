<!-- eslint-disable vue/no-v-html -->
<template>
  <div id="JSCon">
    <PrimeProgressSpinner
      v-if="pageState === 'loading'"
      style="width: 32px; height: 32px; display: flex; height: 90vh"
      strokeWidth="6"
    />
    <div v-if="pageState === 'error'" class="flex justify-center align-middle">
      {{ $t('global.error.noData') }}
    </div>
    <PrimeTabs v-if="pageState === 'ready'" value="0" scrollable>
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
          <div class="mx-auto max-w-[420px] md:w-full md:max-w-none xl:max-w-[1080px]">
            <JobsearchResults
              v-if="!fetchingJobs"
              :results="jobResults"
              :marked-jobs="markedJobs"
              :remove-bookmark="handleRemoveBookmark"
              :add-to-bookmarks="handleAddToBookmark"
              :tab="JobTabs.JOBS"
            />
            <CardLoading :count="10" v-if="fetchingJobs" />
            <BasePaginator
              :rows="10"
              :first="firstRowToShow"
              :totalRecords="jobsCount"
              @page="(event: any) => (params.page = event.page + 1)"
            />
          </div>
        </PrimeTabPanel>
        <PrimeTabPanel value="1">
          <div class="mx-auto max-w-[420px] md:w-full md:max-w-none xl:max-w-[1080px]">
            <JobsearchResults
              :results="markedJobs"
              :marked-jobs="markedJobs"
              :remove-bookmark="handleRemoveBookmark"
              :add-to-bookmarks="handleAddToBookmark"
              :tab="JobTabs.BOOKMARKS"
            />
          </div>
          <div v-if="!markedJobs.length" class="flex h-[50vh] flex-col items-center justify-center">
            <PrimeImage :src="noJobsFoundImg" alt="No bookmark" class="mb-10 opacity-80" />
            <h1 class="text-2xl text-gray-500">
              {{ $t('global.candidate.noBookmarks') }}
            </h1>
          </div>
        </PrimeTabPanel>
        <PrimeTabPanel value="2">
          <div v-if="!appliedJobs.length" class="flex h-[50vh] flex-col items-center justify-center">
            <PrimeImage :src="noJobsFoundImg" alt="No bookmark" class="mb-10 opacity-80" />
            <h1 class="text-2xl text-gray-500">
              {{ $t('global.candidate.noApplications') }}
            </h1>
          </div>
          <div class="mx-auto max-w-[420px] md:w-full md:max-w-none xl:max-w-[1080px]">
            <JobsearchResults
              :results="appliedJobs"
              :marked-jobs="markedJobs"
              :remove-bookmark="handleRemoveBookmark"
              :add-to-bookmarks="handleAddToBookmark"
              :tab="JobTabs.APPLICATIONS"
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
import { JobTabs, type AppliedJob, type SearchResult } from '~/ts/types/job.types'
import noJobsFoundImg from '~/assets/images/jobs/no-jobs-found.png'
import { IMPORTANCE } from '~/utils/promiseWithRetry'

// TODO add pagination
// TODO add bookmarks DB requests
// TODO send application modal
// TODO navigate to video interview
// TODO navigate to job page (`/job/${item.bookingId}/${item.companyId}/${window.btoa(item.hasJobCode)}`)
///////////////////////////////////////////////////
// TODO stop playing video when it is out of viewport
// TODO allow only 1 video to play at a time
// TODO V1 conditional showApplyButtons needed?

definePageMeta({
  layout: 'candidate-layout',
})

const { t } = useI18n()
const { getOpenJobs, bookmark, removeBookmark } = useJobStore()

const pageState = ref<PageState>('loading')
const jobsCount = ref(0)
const { showSuccess } = useMetruToast()
const jobResults = ref<SearchResult[]>([])
const markedJobs = ref<AppliedJob[]>([])
const appliedJobs = ref<AppliedJob[]>([])
const { userEmail } = useAuthStore()
const fetchingJobs = ref<boolean>(false)
const params = useUrlSearchParams('history')

watch(
  () => params.page,
  pageNum => {
    handlePageChange(+pageNum)
  },
  { deep: true },
)

const firstRowToShow = computed(() => {
  if (!params.page) return 0
  const row = (+params.page - 1) * 10
  return row
})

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

const handleAddToBookmark = (job: SearchResult) => {
  promiseWithRetry(
    () => bookmark({ bookingId: job.bookingId, jobAdId: job._id.$oid }),
    IMPORTANCE.MEDIUM,
    () => {
      showSuccess({
        message: 'Bookmarked successfully',
      })
    },
  )
  markedJobs.value.push(job)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
}

const handleRemoveBookmark = (job: SearchResult) => {
  promiseWithRetry(
    () => removeBookmark({ bookingId: job.bookingId, jobAdId: job._id.$oid }),
    IMPORTANCE.MEDIUM,
    () => {
      showSuccess({
        message: 'Bookmarked removed successfully',
      })
    },
  )
  const index = markedJobs.value.findIndex(_job => _job._id.$oid === job._id.$oid)
  if (index > -1) markedJobs.value.splice(index, 1)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
}

onMounted(async () => {
  try {
    console.log('EMAIL', userEmail)
    const allJobs = await getOpenJobs({ page: +params.page || 1, count: 10 })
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

const handlePageChange = async (pageNum: number) => {
  try {
    document.getElementById('JSCon')?.scrollIntoView({ behavior: 'smooth' })
    fetchingJobs.value = true
    console.log('loading: ', true)
    const allJobs = await getOpenJobs({ page: pageNum, count: 10 })
    jobResults.value = allJobs!.SearchResult
    fetchingJobs.value = false
  } catch (e) {
    console.error('Error fetching data: ', e)
    pageState.value = 'error'
  }
}
</script>

<style>
.p-tablist-tab-list {
  @apply mx-auto md:mb-6 md:pl-2 lg:rounded-lg xl:max-w-[1080px];
}
.p-tab {
  @apply border-b-2 border-t-0 bg-transparent;
}
.p-tab-active {
  @apply border-t-0 border-b-primary-500;
}
.p-tabpanels {
  @apply bg-transparent p-0;
}
</style>
