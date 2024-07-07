<template>
  <div>
    <div class="mx-auto mb-2 max-w-6xl">
      <PrimeTabMenu :model="tabItems" />
    </div>
    <div v-if="pageState === 'loading'" class="mx-auto mb-16 max-w-6xl sm:m-0">
      <PrimeProgressSpinner style="width: 32px; height: 32px" strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="mx-auto mb-16 max-w-6xl sm:m-0">
      {{ $t('global.error.noData') }}
    </div>
    <div v-if="pageState === 'ready' && jobResults.length" class="mx-auto mb-16 max-w-6xl sm:m-0">
      <!-- JOB ENTRY	 -->
      <div v-for="(job, index) in jobResults" :key="index" class="mb-16">
        <!-- VIDEO/PIC -->
        <div class="aspect-video overflow-hidden bg-black sm:max-w-full">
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
        <div class="grid grid-cols-[auto_1fr_auto] items-start gap-2 pb-2 pl-2 pt-2 border-t">
          <PrimeImage
            :src="job.Company[0].companyLogo || noLogo"
            alt="candidate-picture"
            imageClass="w-12 h-12 mr-2 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90 border border-secondary-500"
            preview
          />
          <div>
            <!-- Job title -->
            <h1 class="custom-line-height mb-1 font-bold">{{ job.jobTitle }}</h1>
            <!-- Company name and job published time -->
            <p class="text-xs text-gray-500">
              <span class="mr-1">{{ job.Company[0].compName }}</span>
              <!-- Bullet separator -->
              &bull;
              <span class="ml-1">5 days ago</span>
            </p>
          </div>
          <PrimeButton severity="contrast" text rounded aria-label="Options" class="text-black">
            <i class="pi pi-ellipsis-v sm:text-sm md:text-xl text-secondary-500" />
          </PrimeButton>
        </div>
        <!--  -->
        <div class="p-2 flex flex-col gap-2 border-b">
          <div class="flex gap-4">
						<div class="min-w-12 text-center">
							<i class="pi pi-map-marker text-xl text-secondary-500" />
						</div>
            <p class="text-base">{{ job.jobLocation }}</p>
          </div>
          <div class="flex align-middle gap-4">
						<div class="min-w-12 text-center">
							<i class="pi pi-calendar-clock text-xl text-secondary-500" />
						</div>
            <p>{{ job.employmentType }}</p>
          </div>
          <div class="flex align-middle gap-4">
						<div class="min-w-12 text-center">
							<i class="pi pi-building text-xl text-secondary-500" />
						</div>
            <p>{{ job.businessType.join(', ') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { PageState } from '~/ts/types/general.types'
import type { SearchResult } from '~/ts/types/job.types'
import { findValidImageURL } from '~/utils'
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import noLogo from '~/assets/images/company/no-logo.png'

definePageMeta({
  layout: 'default',
})

const { getOpenJobs } = useJobStore()

const jobResults = ref<SearchResult[]>([])
const pageState = ref<PageState>('loading')
const tabItems = ref<MenuItem[]>([
  {
    label: 'Job Search',
    icon: 'pi pi-fw pi-search',
    command: () => {
      console.log('Job Search')
    },
    class: 'min-w-40',
  },
  {
    label: 'Bookmarks',
    icon: 'pi pi-fw pi-bookmark',
    command: () => {
      console.log('Bookmarks')
    },
    class: 'min-w-40',
  },
  {
    label: 'Applications',
    icon: 'pi pi-fw pi-list',
    command: () => {
      console.log('Applications')
    },
  },
])

const getPosterUrl = (job: SearchResult) => {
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

onMounted(async () => {
  try {
    const allJobs = await getOpenJobs({ page: 3, count: 10 })
    if (!allJobs) {
      pageState.value = 'error'
      return console.error('No jobs found')
    }
    console.log({ allJobs })
    pageState.value = 'ready'
    jobResults.value = allJobs.SearchResult
  } catch (e) {
    console.error('Error fetching data:', e)
    pageState.value = 'error'
  }
})
</script>

<style>
.custom-line-height {
  line-height: 1.2;
}
</style>
