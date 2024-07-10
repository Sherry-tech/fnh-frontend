<!-- eslint-disable vue/no-v-html -->
<template>
  <div class="bg-gray-300">
		<!-- TAB MENU -->
    <div class="mx-auto max-w-6xl sticky top-0 z-50 shadow-sm">
      <PrimeTabMenu :model="tabItems" />
    </div>
    <div v-if="pageState === 'loading'" class="m-0 mx-auto mb-16 max-w-6xl">
      <PrimeProgressSpinner style="width: 32px; height: 32px" strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="m-0 mx-auto mb-16 max-w-6xl">
      {{ $t('global.error.noData') }}
    </div>
    <div v-if="pageState === 'ready' && jobResults.length" class="max-w-6xl">
      <!-- JOB ENTRY	 -->
      <div v-for="(job, index) in jobResults" :key="index" class="mb-16">
        <!-- VIDEO/PIC -->
        <div class="aspect-video max-w-full overflow-hidden bg-black">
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
            imageClass="w-12 h-12 mr-2 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90 border border-secondary-500"
            preview
          />
          <div>
            <!-- Job title -->
            <h1 class="custom-line-height mb-1 font-bold">{{ job.jobTitle }}</h1>
            <!-- Company name and job published time -->
            <p class="text-xs text-gray-500">
              <span>{{ job.Company[0].compName }}</span>
              <!-- Bullet separator -->
              <span class="mx-1 mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>{{ job.jobAdViewCount }} Aufrufe</span>
              <span class="mx-1 mb-1 inline-block h-[3px] w-[3px] rounded-full bg-gray-500" />
              <span>5 days ago</span>
            </p>
          </div>
          <PrimeButton severity="contrast" text rounded aria-label="Options" class="text-black">
            <i class="pi pi-ellipsis-v text-sm text-secondary-500 md:text-xl" />
          </PrimeButton>
        </div>
        <!-- GENERAL JOB INFO - LOCATION, TIME, POSITION, DESCRIPTION -->
        <div class="flex flex-col gap-2 border-b p-2">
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
          <PrimeAccordion>
            <PrimeAccordionPanel :value="`${index}`">
              <PrimeAccordionHeader>
                <div class="flex gap-4 align-middle">
                  <div class="min-w-12 text-center">
                    <i class="pi pi-info-circle text-xl text-secondary-500" />
                  </div>
                  <p class="text-secondary-500 underline">{{ $t('global.general.description') }}</p>
                </div>
              </PrimeAccordionHeader>
              <PrimeAccordionContent>
                <p v-html="job.presentYourCompany" />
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
import type { SearchResult } from '~/ts/types/job.types'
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

<style scoped>
.custom-line-height {
  line-height: 1.2;
}
.p-accordion {
  @apply m-0 border-none bg-transparent p-0;
}

.p-accordionpanel {
  @apply m-0 border-none bg-transparent p-0;
}

.p-accordionheader {
  @apply m-0 justify-between border-none bg-transparent p-0 pr-2;
}
</style>
