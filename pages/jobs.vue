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
    <div class="sticky top-0 z-[9999] mx-auto max-w-6xl shadow-sm">
      <PrimeTabMenu v-model:activeIndex="active" :model="tabItems" />
    </div>
    <!-- ALL JOBS -->
    <div v-if="pageState === 'ready' && jobResults.length && active === 0" class="max-w-6xl">
      <!-- JOB ENTRY	 -->
      <div
        v-for="(job, index) in jobResults"
        :key="index"
        class="mb-5 border-b-[20px] border-gray-200 bg-white pb-4 shadow-sm"
      >
        <!-- VIDEO/PIC -->
        <div class="relative aspect-video max-w-full overflow-hidden bg-black">
          <!-- BOOKMARKED INDICATOR -->
          <div
            v-if="isBookmarked(job._id.$oid)"
            class="absolute right-4 top-4 z-10 cursor-pointer"
            @click="removeBookmark(job._id.$oid)"
          >
            <i class="pi pi-bookmark-fill text-xl text-secondary-500" />
          </div>
          <video
            :key="index"
            :src="
              job.jobReelLink || 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
            "
            :controls="job.jobReelLink.length > 0"
            class="h-full w-full object-contain brightness-90"
            :poster="getPosterUrl(job)"
            alt="job-video"
          />
        </div>
        <!-- JOB TITLE -->
        <div class="grid grid-cols-[auto_1fr_auto] items-start gap-2 border-t pb-2 pl-2 pt-2">
          <PrimeImage
            :src="job.Company[0].companyLogo || noLogo"
            alt="candidate-picture"
            imageClass="w-12 h-12 mr-2 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90"
            preview
          />
          <div class="cursor-pointer" @click="navToJobAdPage">
            <!-- Job title -->
            <h1 class="custom-line-height mb-1 line-clamp-2 max-h-[36px] overflow-hidden font-bold">
              {{ job.jobTitle }}
            </h1>
            <!-- Company name and job published time -->
            <p class="text-xs text-gray-500">
              <span>{{ job.Company[0].compName }}</span>
              <!-- Bullet separator -->
              <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>{{ $t('global.general.views', job.jobAdViewCount) }}</span>
              <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>5 days ago</span>
            </p>
          </div>
          <PrimeButton
            severity="contrast"
            text
            rounded
            aria-label="Options"
            class="text-black"
            aria-haspopup="true"
            :aria-controls="`overlay_tmenu_${index}`"
            @click="(e: MouseEvent) => toggleMenu(e, index)"
          >
            <i class="pi pi-ellipsis-v text-secondary-500" />
          </PrimeButton>
          <PrimeTieredMenu :id="`overlay_tmenu_${index}`" ref="menus" :model="menuItems(job)" popup />
        </div>
        <!-- GENERAL JOB INFO - LOCATION, TIME, POSITION, DESCRIPTION -->
        <div class="flex flex-col gap-2 p-2">
          <!-- LOCATION -->
          <div class="flex gap-4">
            <div class="min-w-12 text-center">
              <i class="pi pi-map-marker text-xl text-secondary-500" />
            </div>
            <p class="text-base">{{ job.jobLocation }}</p>
          </div>
          <!-- TIME -->
          <div class="flex gap-4 align-middle">
            <div class="min-w-12 text-center">
              <i class="pi pi-calendar-clock text-xl text-secondary-500" />
            </div>
            <p>{{ job.employmentType }}</p>
          </div>
          <!-- POSITION -->
          <div class="flex gap-4 align-middle">
            <div class="min-w-12 text-center">
              <i class="pi pi-building text-xl text-secondary-500" />
            </div>
            <p>{{ job.businessType.join(', ') }}</p>
          </div>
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
                  <div class="flex justify-end">
                    <p class="text-secondary-500 underline">
                      <NuxtLink to="/jobs">
                        <i class="pi pi-info-circle ml-2" />{{ $t('global.general.moreInfo') }}
                      </NuxtLink>
                    </p>
                  </div>
                </div>
              </PrimeAccordionContent>
            </PrimeAccordionPanel>
          </PrimeAccordion>
        </div>
      </div>
    </div>
    <!-- BOOKMARKED JOBS -->
    <div v-if="pageState === 'ready' && active === 1" class="max-w-6xl">
      <!-- JOB ENTRY	 -->
      <div
        v-for="(job, index) in markedJobs"
        :key="index"
        class="mb-5 border-b-[20px] border-gray-200 bg-white pb-4 shadow-sm"
      >
        <!-- VIDEO/PIC -->
        <div class="relative aspect-video max-w-full overflow-hidden bg-black">
          <!-- BOOKMARKED INDICATOR -->
          <div
            v-if="isBookmarked(job._id.$oid)"
            class="absolute right-4 top-4 z-10 cursor-pointer"
            @click="removeBookmark(job._id.$oid)"
          >
            <i class="pi pi-bookmark-fill text-xl text-secondary-500" />
          </div>
          <video
            :key="index"
            :src="
              job.jobReelLink || 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
            "
            :controls="job.jobReelLink.length > 0"
            class="h-full w-full object-contain brightness-90"
            :poster="getPosterUrl(job)"
            alt="job-video"
          />
        </div>
        <!-- JOB TITLE -->
        <div class="grid grid-cols-[auto_1fr_auto] items-start gap-2 border-t pb-2 pl-2 pt-2">
          <PrimeImage
            :src="job.Company[0].companyLogo || noLogo"
            alt="candidate-picture"
            imageClass="w-12 h-12 mr-2 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90"
            preview
          />
          <div class="cursor-pointer" @click="navToJobAdPage">
            <!-- Job title -->
            <h1 class="custom-line-height mb-1 line-clamp-2 max-h-[36px] overflow-hidden font-bold">
              {{ job.jobTitle }}
            </h1>
            <!-- Company name and job published time -->
            <p class="text-xs text-gray-500">
              <span>{{ job.Company[0].compName }}</span>
              <!-- Bullet separator -->
              <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>{{ $t('global.general.views', job.jobAdViewCount) }}</span>
              <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>5 days ago</span>
            </p>
          </div>
          <PrimeButton
            severity="contrast"
            text
            rounded
            aria-label="Options"
            class="text-black"
            aria-haspopup="true"
            :aria-controls="`overlay_tmenu_${index}`"
            @click="(e: MouseEvent) => toggleMenu(e, index)"
          >
            <i class="pi pi-ellipsis-v text-secondary-500" />
          </PrimeButton>
          <PrimeTieredMenu :id="`overlay_tmenu_${index}`" ref="menus" :model="menuItems(job)" popup />
        </div>
        <!-- GENERAL JOB INFO - LOCATION, TIME, POSITION, DESCRIPTION -->
        <div class="flex flex-col gap-2 p-2">
          <!-- LOCATION -->
          <div class="flex gap-4">
            <div class="min-w-12 text-center">
              <i class="pi pi-map-marker text-xl text-secondary-500" />
            </div>
            <p class="text-base">{{ job.jobLocation }}</p>
          </div>
          <!-- TIME -->
          <div class="flex gap-4 align-middle">
            <div class="min-w-12 text-center">
              <i class="pi pi-calendar-clock text-xl text-secondary-500" />
            </div>
            <p>{{ job.employmentType }}</p>
          </div>
          <!-- POSITION -->
          <div class="flex gap-4 align-middle">
            <div class="min-w-12 text-center">
              <i class="pi pi-building text-xl text-secondary-500" />
            </div>
            <p>{{ job.businessType.join(', ') }}</p>
          </div>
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
                  <div class="flex justify-end">
                    <p class="text-secondary-500 underline">
                      <NuxtLink to="/jobs">{{ $t('global.general.moreInfo') }}</NuxtLink>
                    </p>
                  </div>
                </div>
              </PrimeAccordionContent>
            </PrimeAccordionPanel>
          </PrimeAccordion>
        </div>
      </div>
    </div>
    <!-- APPLIED JOBS -->
    <div v-if="pageState === 'ready' && active === 2" class="max-w-6xl">
      <!-- JOB ENTRY	 -->
      <div
        v-for="(job, index) in appliedJobs"
        :key="index"
        class="mb-5 border-b-[20px] border-gray-200 bg-white pb-4 shadow-sm"
      >
        <!-- VIDEO/PIC -->
        <div class="relative aspect-video max-w-full overflow-hidden bg-black">
          <!-- BOOKMARKED INDICATOR -->
          <div
            v-if="isBookmarked(job._id.$oid)"
            class="absolute right-4 top-4 z-10 cursor-pointer"
            @click="removeBookmark(job._id.$oid)"
          >
            <i class="pi pi-bookmark-fill text-xl text-secondary-500" />
          </div>
          <video
            :key="index"
            :src="
              job.jobReelLink || 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
            "
            :controls="job.jobReelLink.length > 0"
            class="h-full w-full object-contain brightness-90"
            :poster="getPosterUrl(job)"
            alt="job-video"
          />
        </div>
        <!-- JOB TITLE -->
        <div class="grid grid-cols-[auto_1fr_auto] items-start gap-2 border-t pb-2 pl-2 pt-2">
          <PrimeImage
            :src="job.Company[0].companyLogo || noLogo"
            alt="candidate-picture"
            imageClass="w-12 h-12 mr-2 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90"
            preview
          />
          <div class="cursor-pointer" @click="navToJobAdPage">
            <!-- Job title -->
            <h1 class="custom-line-height mb-1 line-clamp-2 max-h-[36px] overflow-hidden font-bold">
              {{ job.jobTitle }}
            </h1>
            <!-- Company name and job published time -->
            <p class="text-xs text-gray-500">
              <span>{{ job.Company[0].compName }}</span>
              <!-- Bullet separator -->
              <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>{{ $t('global.general.views', job.jobAdViewCount) }}</span>
              <span class="mx-[5px] mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>5 days ago</span>
            </p>
          </div>
          <PrimeButton
            severity="contrast"
            text
            rounded
            aria-label="Options"
            class="text-black"
            aria-haspopup="true"
            :aria-controls="`overlay_tmenu_${index}`"
            @click="(e: MouseEvent) => toggleMenu(e, index)"
          >
            <i class="pi pi-ellipsis-v text-secondary-500" />
          </PrimeButton>
          <PrimeTieredMenu :id="`overlay_tmenu_${index}`" ref="menus" :model="menuItems(job)" popup />
        </div>
        <!-- GENERAL JOB INFO - LOCATION, TIME, POSITION, DESCRIPTION -->
        <div class="flex flex-col gap-2 p-2">
          <!-- LOCATION -->
          <div class="flex gap-4">
            <div class="min-w-12 text-center">
              <i class="pi pi-map-marker text-xl text-secondary-500" />
            </div>
            <p class="text-base">{{ job.jobLocation }}</p>
          </div>
          <!-- TIME -->
          <div class="flex gap-4 align-middle">
            <div class="min-w-12 text-center">
              <i class="pi pi-calendar-clock text-xl text-secondary-500" />
            </div>
            <p>{{ job.employmentType }}</p>
          </div>
          <!-- POSITION -->
          <div class="flex gap-4 align-middle">
            <div class="min-w-12 text-center">
              <i class="pi pi-building text-xl text-secondary-500" />
            </div>
            <p>{{ job.businessType.join(', ') }}</p>
          </div>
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
                  <div class="flex justify-end">
                    <p class="text-secondary-500 underline">
                      <NuxtLink to="/jobs">{{ $t('global.general.moreInfo') }}</NuxtLink>
                    </p>
                  </div>
                </div>
              </PrimeAccordionContent>
            </PrimeAccordionPanel>
          </PrimeAccordion>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { PageState } from '~/ts/types/general.types'
import type { AppliedJob, SearchResult } from '~/ts/types/job.types'
import type { TieredMenuMethods } from 'primevue/tieredmenu'
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import noLogo from '~/assets/images/company/no-logo.png'

// TODO allow only 1 video to play at a time
// TODO stop video when it is out of viewport

definePageMeta({
  layout: 'default',
})

const { t } = useI18n()
const { getOpenJobs } = useJobStore()

const pageState = ref<PageState>('loading')

const jobResults = ref<SearchResult[]>([])
const markedJobs = ref<AppliedJob[]>([])
const appliedJobs = ref<AppliedJob[]>([])

const isBookmarked = (jobId: string) => markedJobs.value.some(job => job._id.$oid === jobId)
const addToBookmarks = (job: SearchResult | AppliedJob) => {
  markedJobs.value.push(job)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
  // TODO update DB
}
const removeBookmark = (jobId: string) => {
  const index = markedJobs.value.findIndex(job => job._id.$oid === jobId)
  if (index > -1) markedJobs.value.splice(index, 1)
  tabItems.value[1].label = t('global.general.bookmark', markedJobs.value.length)
  // TODO update DB
}

const tabItems = ref<MenuItem[]>([
  {
    label: t('global.general.jobSearch'),
    icon: 'pi pi-fw pi-search',
    command: () => {
      console.log('Job Search')
    },
    class: 'min-w-[fit-content]',
  },
  {
    label: t('global.general.bookmark', 0),
    icon: 'pi pi-fw pi-bookmark',
    command: () => {
      console.log('Bookmarks')
    },
    class: 'min-w-[fit-content]',
  },
  {
    label: t('global.general.applications', 0),
    icon: 'pi pi-fw pi-list',
    command: () => {
      console.log('Applications')
    },
    class: 'min-w-[fit-content]',
  },
])
const active = ref(0)

const menus = ref<TieredMenuMethods[]>([])
const menuItems = ref((job: SearchResult | AppliedJob) => [
  {
    label: isBookmarked(job._id.$oid) ? t('global.general.bookmarked') : t('global.general.bookmarkAction'),
    class: 'min-w-[fit-content]',
    icon: `pi pi-bookmark${isBookmarked(job._id.$oid) ? '-fill' : ''} text-secondary-500 mr-2`,
    command: () => {
      if (isBookmarked(job._id.$oid)) return removeBookmark(job._id.$oid)
      return addToBookmarks(job)
    },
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
    class: 'min-w-[fit-content]',
    icon: 'pi pi-video text-secondary-500 mr-2',
    command: () => {
      console.log('Video Interview')
    },
  },
])

const navToJobAdPage = () => {
  console.log('Navigate to job ad page')
}

const getPosterUrl = (job: SearchResult | AppliedJob) => {
  if (job.thumbNailLink.length) return job.thumbNailLink
  // if (job.Company[0].companyImageGallery.length) {
  // 	const validImage = findValidImageURL(job.Company[0].companyImageGallery)
  // 	if (validImage?.length) return validImage
  // }
  if (job.previewImages.length) {
    const validImage = findValidImageURL(job.previewImages)
    if (validImage?.length) return validImage
  }
  return weAreHiringImg
}

const toggleMenu = (event: MouseEvent, index: number) => {
  menus.value[index].toggle(event)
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
    console.error('Error fetching data:', e)
    pageState.value = 'error'
  }
})
</script>

<style scoped>
.custom-line-height {
  line-height: 1.2;
}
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
