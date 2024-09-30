<template>
  <div
    v-for="(job, index) in results"
    :key="index"
    class="group mb-5 border-b-[20px] border-gray-200 bg-white pb-4 md:mb-10 md:flex md:flex-row-reverse md:border-none md:pb-0 lg:mb-6 lg:overflow-hidden lg:rounded-lg lg:pb-0"
  >
    <!-- ENTRY VIDEO/PIC -->
    <JobsearchEntryVideo
      :job="job"
      :isBookmark="isBookmarked(markedJobs, job._id.$oid)"
      :removeBookmark="removeBookmark"
    />
    <div class="w-full md:mr-4 md:border-r-4 md:border-r-gray-100">
      <!-- ENTRY HEADER -->
      <div class="grid grid-cols-[auto_1fr_auto] items-start gap-2 pb-2 pl-2 pt-2">
        <PrimeImage
          :src="job.Company[0].companyLogo || noLogo"
          alt="candidate-picture"
          imageClass="w-12 h-12 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90"
          preview
        />
        <JobsearchEntryTitleSection :job="job" />
        <div class="flex">
          <PrimeButton
            v-tooltip="
              isBookmarked(props.markedJobs, job._id.$oid)
                ? t('global.general.bookmarked')
                : t('global.general.bookmarkAction')
            "
            placeholder="Top"
            type="text"
            severity="contrast"
            text
            rounded
            aria-label="Options"
            class="hidden p-2 xl:block"
            @click="() => handleBookmark(job)"
          >
            <i
              :class="`pi pi-bookmark${isBookmarked(markedJobs, job._id.$oid) ? '-fill' : ''} hidden text-secondary-500 lg:static`"
            />
          </PrimeButton>
          <PrimeButton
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
      <JobsearchEntryDetails :job="job" :index="index" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TieredMenuMethods } from 'primevue/tieredmenu'
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'
import noLogo from '~/assets/images/company/no-logo.png'

const props = defineProps<{
  results: SearchResult[] | AppliedJob[]
  markedJobs: AppliedJob[]
  removeBookmark: (jobId: string) => void
  addToBookmarks: (job: SearchResult | AppliedJob) => void
}>()

const { t } = useI18n()
const { $viewport } = useNuxtApp()

// TieredMenu Methods and MenuItems
const menus = ref<TieredMenuMethods[]>([])
const menuItems = ref((job: SearchResult | AppliedJob) => [
  {
    label: isBookmarked(props.markedJobs, job._id.$oid)
      ? t('global.general.bookmarked')
      : t('global.general.bookmarkAction'),
    class: 'min-w-[fit-content]',
    icon: `pi pi-bookmark${isBookmarked(props.markedJobs, job._id.$oid) ? '-fill' : ''} text-secondary-500 mr-2`,
    command: () => handleBookmark(job),
  },
  {
    separator: true,
    class: 'my-1',
  },
  {
    label: t('global.candidate.sendApplication'),
    class: 'min-w-[fit-content] mb-1',
    icon: 'pi pi-envelope text-secondary-500 mr-2',
    command: () => {
      console.log('Send Application')
    },
  },
  {
    label: t('global.general.videoInterview'),
    class: 'min-w-[fit-content] mb-1',
    icon: 'pi pi-video text-secondary-500 mr-2',
    command: () => {
      console.log('Video Interview')
    },
  },
  {
    label: t('global.general.moreInfo'),
    class: 'min-w-[fit-content]',
    icon: 'pi pi-info-circle text-secondary-500 mr-2',
    command: () => {
      console.log('Nav to job ad page')
    },
  },
])
const handleBookmark = (job: SearchResult | AppliedJob) => {
  if (isBookmarked(props.markedJobs, job._id.$oid)) return props.removeBookmark(job._id.$oid)
  return props.addToBookmarks(job)
}
const toggleMenu = (event: MouseEvent, index: number) => {
  menus.value[index].toggle(event)
}
</script>
