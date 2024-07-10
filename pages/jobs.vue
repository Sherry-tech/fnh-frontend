<!-- eslint-disable vue/no-v-html -->
<template>
  <div>
    <!-- TAB MENU -->
    <div class="sticky top-0 z-50 mx-auto max-w-6xl shadow-sm">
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
      <div v-for="(job, index) in jobResults" :key="index" class="border-b-[20px] border-gray-200 pb-2">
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
            imageClass="w-12 h-12 mr-2 rounded-lg shadow-sm print:h-44 print:w-44 overflow-x-hidden brightness-90"
            preview
          />
          <div class="cursor-pointer" @click="navToJobAdPage">
            <!-- Job title -->
            <h1 class="custom-line-height mb-1 font-bold">{{ job.jobTitle }}</h1>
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
          <PrimeTieredMenu
					:id="`overlay_tmenu_${index}`"
					ref="menus"
					:model="menuItems"
					popup
					/>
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
                <div class="flex gap-4 align-middle">
                  <div class="min-w-12 text-center">
                    <i class="pi pi-info-circle text-xl text-secondary-500" />
                  </div>
                  <p class="font-medium text-secondary-500 underline">{{ $t('global.company.jobDescription') }}</p>
                </div>
              </PrimeAccordionHeader>
              <PrimeAccordionContent>
                <!-- <p v-html="job.presentYourCompany" /> -->
                <p class="mb-4" v-html="job.taskDescription" />
                <div class="flex justify-end">
                  <p class="text-secondary-500 underline">
                    <NuxtLink to="/jobs">{{ $t('global.general.moreInfo') }}</NuxtLink>
                  </p>
                  <!-- <p class="text-secondary-500 underline">
                    <NuxtLink to="/jobs">{{ $t('global.general.videoInterview') }}</NuxtLink>
                  </p>
                  <p class="text-secondary-500 underline">
                    <NuxtLink to="/jobs">{{ $t('global.candidate.sendApplication') }}</NuxtLink>
                  </p> -->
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
import type { SearchResult } from '~/ts/types/job.types'
import type { TieredMenuMethods } from 'primevue/tieredmenu'
import weAreHiringImg from '~/assets/images/jobs/hiring-jobvideo.png'
import noLogo from '~/assets/images/company/no-logo.png'

definePageMeta({
  layout: 'default',
})

const { t } = useI18n()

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
    label: t('global.general.bookmark', 2),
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
const menus = ref<TieredMenuMethods[]>([])
const menuItems = ref([
  {
    label: t('global.general.bookmark'),
    icon: 'pi pi-bookmark',
  },
  {
    separator: true,
  },
  {
    label: t('global.candidate.sendApplication'),
    icon: 'pi pi-envelope',
  },
  {
    label: t('global.general.videoInterview'),
    icon: 'pi pi-video',
  },
])

const navToJobAdPage = () => {
  console.log('Navigate to job ad page')
}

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

const toggleMenu = (event: MouseEvent, index: number) => {
  menus.value[index].toggle(event)
}

onMounted(async () => {
  try {
    const allJobs = await getOpenJobs({ page: 1, count: 10, candidateEmail: '' })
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
