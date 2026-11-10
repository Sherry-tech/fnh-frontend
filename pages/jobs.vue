<!-- eslint-disable vue/no-v-html -->
<template>
  <div id="JSCon">
    <div
      v-if="pageState === 'loading'"
      class="mx-auto my-9 w-full max-w-[420px] px-4 md:max-w-none md:px-0 xl:max-w-[1080px]"
    >
      <Loading />
      <Loading />
      <Loading />
      <Loading />
      <Loading />
    </div>
    <div v-if="pageState === 'error'" class="flex justify-center align-middle">
      {{ $t('global.error.noData') }}
    </div>
    <PrimeTabs v-if="isLoggedIn && pageState === 'ready'" value="0" scrollable>
      <PrimeTabList class="mb-6 rounded-lg">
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
      <PrimeTabPanels class="bg-transparent p-0">
        <PrimeTabPanel value="0" class="rounded-lg">
          <div class="mx-auto grid gap-6">
            <!-- <BaseButton severity="secondary" label="filters" badge="2" /> -->
            <div
              class="flex flex-wrap items-center justify-center gap-4 rounded-lg bg-white p-4 md:flex-nowrap md:gap-6 md:p-6"
            >
              <BaseInput
                class="w-full md:flex-1"
                :placeholder="$t('candidate.jobSearch.searchPlaceholder')"
                name="textSearch"
                type="text"
              />
              <BaseButton
                class="!min-w-0 flex-1 px-6 md:!min-w-36 md:flex-none"
                :label="$t('global.general.search')"
                severity="secondary"
                @click="handleTextSearch"
              />
              <BaseButton
                :label="$t('candidate.jobSearch.filters')"
                severity="secondary"
                icon="pi pi-filter text-base"
                class="!min-w-0 flex-1 px-6 shadow-none md:!min-w-36 md:flex-none"
                :badge="`${filtersCount}`"
                @click="() => toggleFilters(!showFilters)"
                :outlined="filtersCount === 0"
                raised
                pt:pcBadge="bg-primary-500"
              />
            </div>
            <JobSearchResults
              v-if="!fetchingJobs && jobResults.length"
              :results="jobResults"
              :marked-jobs="markedJobs"
              :remove-bookmark="handleRemoveBookmark"
              :add-to-bookmarks="handleAddToBookmark"
              :tab="JobTabs.JOBS"
              :show-options="!isRecruiter"
            />
            <div class="flex items-center justify-center" v-if="!fetchingJobs && jobResults.length === 0">
              <p class="text-2xl text-gray-500">{{ $t('candidate.jobSearch.noJobs') }}</p>
            </div>
            <CardLoading :count="10" v-if="fetchingJobs" />
            <JobSearchFilters
              @filter="filter"
              @clearFilter="clearFilter"
              :showFilters="showFilters"
              @toggleFilters="toggleFilters"
            />
            <BasePaginator
              v-if="jobResults.length"
              :rows="10"
              :first="firstRowToShow"
              :totalRecords="jobsCount"
              @page="(event: any) => handlePageChange(+event.page + 1)"
            />
          </div>
        </PrimeTabPanel>
        <PrimeTabPanel value="1">
          <div class="mx-auto grid gap-6">
            <JobSearchResults
              :results="markedJobs"
              :marked-jobs="markedJobs"
              :remove-bookmark="handleRemoveBookmark"
              :add-to-bookmarks="handleAddToBookmark"
              :tab="JobTabs.BOOKMARKS"
              :show-options="!isRecruiter"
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
          <div class="mx-auto grid gap-6">
            <JobSearchResults
              :results="appliedJobs"
              :marked-jobs="markedJobs"
              :remove-bookmark="handleRemoveBookmark"
              :add-to-bookmarks="handleAddToBookmark"
              :tab="JobTabs.APPLICATIONS"
              :show-options="!isRecruiter"
            />
          </div>
        </PrimeTabPanel>
      </PrimeTabPanels>
    </PrimeTabs>
    <div
      v-else-if="pageState === 'ready'"
      class="mx-auto my-9 w-full max-w-[420px] px-4 md:max-w-none md:px-0 xl:max-w-[1080px]"
    >
      <!-- <BaseButton severity="secondary" label="filters" badge="2" /> -->
      <!-- Wraps below `md`: the input plus two min-width buttons cannot share one
           row on a phone without pushing the page into horizontal overflow. -->
      <div class="mb-4 flex flex-wrap items-center justify-center gap-4 md:flex-nowrap">
        <BaseInput
          class="w-full md:flex-1"
          :placeholder="$t('candidate.jobSearch.searchPlaceholder')"
          name="textSearch"
          type="text"
        />
        <BaseButton
          class="!min-w-0 flex-1 px-6 md:!min-w-36 md:flex-none"
          :label="$t('global.general.search')"
          severity="secondary"
          @click="handleTextSearch"
        />
        <BaseButton
          :label="$t('candidate.jobSearch.filters')"
          severity="secondary"
          icon="pi pi-filter text-base"
          class="!min-w-0 flex-1 px-6 md:!min-w-36 md:flex-none"
          :badge="`${filtersCount}`"
          @click="() => toggleFilters(!showFilters)"
          :outlined="filtersCount === 0"
          raised
          pt:pcBadge="bg-primary-500"
        />
      </div>
      <div class="mx-auto grid gap-6">
        <JobSearchResults
          v-if="!fetchingJobs && jobResults.length"
          :results="jobResults"
          :marked-jobs="markedJobs"
          :remove-bookmark="handleRemoveBookmark"
          :add-to-bookmarks="handleAddToBookmark"
          :tab="JobTabs.JOBS"
          :show-options="!isRecruiter"
        />
      </div>
      <div class="flex items-center justify-center" v-if="!fetchingJobs && jobResults.length === 0">
        <p class="text-2xl text-gray-500">{{ $t('candidate.jobSearch.noJobs') }}</p>
      </div>
      <CardLoading :count="10" v-if="fetchingJobs" />
      <JobSearchFilters
        @filter="filter"
        @clearFilter="clearFilter"
        :showFilters="showFilters"
        @toggleFilters="toggleFilters"
      />
      <BasePaginator
        v-if="jobResults.length"
        :rows="10"
        :first="firstRowToShow"
        :totalRecords="jobsCount"
        @page="(event: any) => handlePageChange(+event.page + 1)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { PageState } from '~/ts/types/general.types'
import { JobTabs, type AppliedJob, type SearchResult } from '~/ts/types/job.types'
import noJobsFoundImg from '~/assets/images/jobs/no-jobs-found.png'
import { IMPORTANCE } from '~/utils/promiseWithRetry'

const { t } = useI18n()
const { getOpenJobs, bookmark, removeBookmark } = useJobStore()
const { jobsCount, markedJobs, appliedJobs, jobResults } = storeToRefs(useJobStore())
const pageState = ref<PageState>('loading')
const { showSuccess } = useMetruToast()
const showFilters = ref<boolean>(false)
const fetchingJobs = ref<boolean>(false)
const { isLoggedIn, isRecruiter } = useAuthStore()
const params = useUrlSearchParams<Record<string, any>>('history', {
  removeFalsyValues: true,
  removeNullishValues: true,
})

definePageMeta({
  layout: 'candidate-layout',
})

const { values, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      textSearch: yup.string().trim(),
    }),
  ),
})

onMounted(async () => {
  try {
    setFieldValue('textSearch', params.textSearch || '')
    const allJobs = await getOpenJobs({ ...params, page: +params.page || 1, count: 10 })
    if (!allJobs) {
      pageState.value = 'error'
      return console.error('No jobs found')
    }
    console.log({ allJobs })
    pageState.value = 'ready'
  } catch (e) {
    console.error('Error fetching data: ', e)
    pageState.value = 'error'
  }
})

const filtersCount = computed(() => {
  let filters = { ...params }
  if (filters.page) delete filters.page
  if (filters.textSearch) delete filters.textSearch
  for (let key in filters) {
    if (!filters[key]) delete filters[key]
  }
  return Object.keys(filters).length
})

const filter = async (values: Record<string, any>) => {
  console.log('values: ', values)
  for (let key in values) {
    if (values[key]) params[key] = values[key]
    else params[key] = null
  }
  params.page = '1'
  fetchingJobs.value = true
  await getOpenJobs({ ...params, count: 10, page: 1 })
  fetchingJobs.value = false
}

const handleTextSearch = async () => {
  params.page = '1'
  params.textSearch = values.textSearch || null
  fetchingJobs.value = true
  await getOpenJobs({ ...params, count: 10, page: 1, textSearch: values.textSearch || null })
  fetchingJobs.value = false
}

const clearFilter = async (values: Record<string, any>) => {
  for (let key in values) {
    if (key === 'textSearch') continue
    params[key] = null
  }
  params.page = '1'
  fetchingJobs.value = true
  await getOpenJobs({ ...params, count: 10, page: 1 })
  fetchingJobs.value = false
}

const firstRowToShow = computed(() => {
  if (!params.page) return 0
  const row = (+params.page - 1) * 10
  return row
})

const tabItems = computed(() => [
  {
    label: t('global.general.jobs', jobsCount.value),
    icon: 'pi pi-fw pi-search lg:text-lg mr-2',
  },
  {
    label: t('global.general.bookmark', markedJobs.value.length),
    icon: 'pi pi-fw pi-bookmark lg:text-lg mr-2',
  },
  {
    label: t('global.general.applications', appliedJobs.value.length),
    icon: 'pi pi-fw pi-list lg:text-lg mr-2',
  },
])

const toggleFilters = (state: boolean) => {
  showFilters.value = state
}

const handleAddToBookmark = (job: SearchResult) => {
  promiseWithRetry(
    () => bookmark({ bookingId: job.bookingId, jobAdId: job._id.$oid }),
    IMPORTANCE.MEDIUM,
    () => {
      showSuccess({
        message: t('candidate.jobSearch.bookmarked'),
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
        message: t('candidate.jobSearch.bookmarkRemoved'),
      })
    },
  )
  const index = markedJobs.value.findIndex(_job => _job._id.$oid === job._id.$oid)
  if (index > -1) markedJobs.value.splice(index, 1)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
}

const handlePageChange = async (pageNum: number) => {
  try {
    params.page = `${pageNum}`
    document.getElementById('JSCon')?.scrollIntoView({ behavior: 'smooth' })
    fetchingJobs.value = true
    await getOpenJobs({ ...params, count: 10, page: pageNum })
    fetchingJobs.value = false
  } catch (e) {
    console.error('Error fetching data: ', e)
    pageState.value = 'error'
  }
}
</script>

<style>
/* .p-tablist-tab-list {
  @apply mx-auto md:mb-6 md:pl-2 lg:rounded-lg xl:max-w-[1080px];
} */
.p-tab {
  @apply border-b-2 border-t-0 bg-transparent;
}
.p-tab-active {
  @apply border-t-0 border-b-primary-500;
}
</style>
