<template>
  <div
    v-for="(job, index) in results"
    :key="index"
    class="group overflow-hidden rounded-lg border-gray-200 bg-white md:flex md:flex-row-reverse md:border-none md:p-4 lg:overflow-hidden"
  >
    <!-- Fixed box so every card's media reads the same size regardless of the
         thumbnail's own aspect ratio or how tall the text column happens to be -->
    <div
      class="aspect-video w-full shrink-0 self-start overflow-hidden border-b md:w-[280px] md:rounded-lg md:border-none xl:w-[380px]"
    >
      <JobSearchMedia :job="job" cover />
    </div>
    <div
      class="w-full min-w-0 p-4 md:mr-4 md:flex md:flex-col md:justify-between md:border-r-4 md:border-r-gray-100 md:p-0"
    >
      <!-- ENTRY HEADER -->
      <div class="relative grid grid-cols-[auto_1fr_auto] items-start gap-2 pb-4">
        <BaseImage
          :src="job.Company[0].companyLogo || noLogo"
          alt="candidate-picture"
          imageClass="w-12 h-12 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90"
          preview
        />
        <JobSearchEntryTitleSection :job="job" />
        <div class="flex">
          <PrimeTag
            v-if="job.appliedCandidateEmail.includes(userEmail!)"
            icon="pi pi-check"
            severity="secondary"
            :value="t('candidate.jobSearch.applied')"
            class="my-2 mr-4"
          />
          <PrimeButton
            v-if="showOptions"
            v-tooltip="
              isBookmarked(props.markedJobs, job._id.$oid)
                ? t('global.general.bookmarked')
                : t('global.general.bookmarkAction')
            "
            placeholder="Top"
            severity="contrast"
            text
            rounded
            aria-label="Options"
            class="hidden p-2 xl:block"
            @click="handleBookmark(job as SearchResult)"
          >
            <i
              :class="`pi pi-bookmark${isBookmarked(markedJobs, job._id.$oid) ? '-fill' : ''} hidden text-secondary-500 lg:static`"
            />
          </PrimeButton>
          <PrimeButton
            v-if="showOptions && (tab === 'jobs' || tab === 'bookmarks')"
            severity="contrast"
            text
            rounded
            aria-label="Options"
            class="mr-2 p-2"
            aria-haspopup="true"
            :aria-controls="`overlay_tmenu_${index}`"
            @click="(e: MouseEvent) => toggleMenu(e, index)"
          >
            <i class="pi pi-ellipsis-v text-secondary-500" />
          </PrimeButton>
          <PrimeTieredMenu
            :id="`overlay_tmenu_${index}`"
            ref="menus"
            :model="$viewport.isGreaterThan('desktop') ? menuItems(job).splice(2, 2) : menuItems(job)"
            popup
          />
        </div>
      </div>
      <!-- GENERAL JOB INFO - LOCATION, TIME, POSITION, DESCRIPTION -->
      <JobSearchEntryDetails :job="job" :index="index" />
    </div>
  </div>
  <JobApplyDialog :isModalOpen="isModalOpen" @toggleModal="toggleModal" :job="applyingJob!" />
</template>

<script setup lang="ts">
import type { TieredMenuMethods } from 'primevue/tieredmenu'
import type { AppliedJob, JobTabs, SearchResult } from '~/ts/types/job.types'
import noLogo from '~/assets/images/company/no-logo.png'
import { isBookmarked } from '~/utils/isBookmarked'

const props = withDefaults(
  defineProps<{
    results: SearchResult[] | AppliedJob[]
    markedJobs: AppliedJob[] | []
    removeBookmark: (job: SearchResult) => void
    addToBookmarks: (job: SearchResult) => void
    tab: JobTabs
    showOptions?: boolean
  }>(),
  { showOptions: true },
)

const { t } = useI18n()
const router = useRouter()
const isModalOpen = ref<boolean>(false)
const applyingJob = ref<SearchResult | undefined>(undefined)
const { $viewport } = useNuxtApp()
const { userEmail, isLoggedIn } = useAuthStore()
const isJobcode = (job: SearchResult) => {
  return !!(job.JobCode && job.JobCode[0]) || (job.Booking && job.Booking[0] && job.Booking[0].isConnectedProduct)
}

watch(isModalOpen, newVal => {
  if (!newVal) {
    applyingJob.value = undefined
  }
})

const toggleModal = (state: boolean) => {
  isModalOpen.value = state
}

// TieredMenu Methods and MenuItems
const menus = ref<TieredMenuMethods[]>([])
const menuItems = ref((job: SearchResult | AppliedJob) => [
  {
    label: isBookmarked(props.markedJobs, job._id.$oid)
      ? t('global.general.bookmarked')
      : t('global.general.bookmarkAction'),
    class: 'min-w-[fit-content]',
    icon: `pi pi-bookmark${isBookmarked(props.markedJobs, job._id.$oid) ? '-fill' : ''} text-secondary-500 mr-2`,
    command: () => handleBookmark(job as SearchResult),
  },
  {
    separator: true,
    class: 'my-1',
  },
  {
    label: t('global.candidate.sendApplication'),
    class: 'min-w-[fit-content] mb-1',
    icon: 'pi pi-envelope text-secondary-500 mr-2',
    disabled: job.appliedCandidateEmail.includes(userEmail!),
    command: () => {
      handleApply(job as SearchResult)
    },
  },
  {
    label: t('global.general.videoInterview'),
    class: 'min-w-[fit-content] mb-1',
    icon: 'pi pi-video text-secondary-500 mr-2',
    disabled: job.appliedCandidateEmail.includes(userEmail!) || !isJobcode(job as SearchResult),
    command: () => {
      const jobItem = job as SearchResult
      router.push(`/job-interview/${jobItem.JobCode[0]._id.$oid}`)
    },
  },
  {
    label: t('global.general.moreInfo'),
    class: 'min-w-[fit-content]',
    icon: 'pi pi-info-circle text-secondary-500 mr-2',
    command: () => {
      router.push(`/job/${job.bookingId}/${job.companyId.$oid}`)
    },
  },
])
const handleBookmark = (job: SearchResult) => {
  if (isLoggedIn) {
    if (isBookmarked(props.markedJobs, job._id.$oid)) return props.removeBookmark(job)
    return props.addToBookmarks(job)
  } else {
    router.push('/signup/login?toJS=true')
  }
}
const toggleMenu = (event: MouseEvent, index: number) => {
  menus.value[index].toggle(event)
}

const handleApply = (job: SearchResult) => {
  if (isLoggedIn) {
    applyingJob.value = job
    isModalOpen.value = true
  } else {
    router.push('/signup/login?toJS=true')
  }
}
</script>
