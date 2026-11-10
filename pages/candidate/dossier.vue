<template>
  <div class="mx-auto w-[1280px] py-10 print:w-full print:p-0">
    <div v-if="isLoading" class="flex h-full w-full items-center justify-center">
      <BaseProgressSpinner strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="flex h-full w-full items-center justify-center">
      {{ $t('global.error.noData') }}
    </div>
    <!-- CANDIDATE DOSSIER -->
    <div
      v-if="candidateDetails && !isLoading"
      class="relative mx-auto w-full rounded-lg bg-white p-8 shadow-xl print:mx-0 print:mb-0 print:w-full print:p-0 print:shadow-none"
    >
      <!-- PRINT BUTTON -->
      <BaseButton
        rounded
        v-tooltip.left="$t('global.general.print')"
        icon="iconify prime-print text-2xl"
        class="fixed bottom-4 right-4 p-7 shadow-sm sm:fixed sm:bottom-4 md:fixed md:top-4 lg:absolute lg:top-4 print:hidden"
        @click="print"
      />
      <!-- COMPANY RELATED HEADER -->
      <section class="flex justify-between pl-10 print:pl-0">
        <h2 v-if="internalRef" class="text-xl text-gray-500">
          {{ $t('global.candidate.reference') }}: {{ internalRef }}
        </h2>
        <img
          v-if="candidateDetails.corporateInfo?.[0]?.companyLogo"
          :src="candidateDetails.corporateInfo?.[0]?.companyLogo"
          alt="Company logo"
          class="mb-6 mr-10 h-24 w-24 print:mr-0 print:h-12 print:w-12"
          loading="lazy"
        />
      </section>
      <!-- DOSSIER HEADER -->
      <section class="flex items-center space-x-14 pb-10 pl-10 print:pl-0">
        <img
          :src="candidateDetails.cProfilePic || '/user/default-pic.png'"
          alt="candidate-picture"
          class="mt-4 h-56 w-56 rounded-full border-4 border-solid border-secondary-500 print:h-44 print:w-44"
          loading="lazy"
        />
        <div>
          <h1 class="text-5xl print:text-4xl">
            {{
              formatFullName(
                candidateDetails.userFirstName || candidateDetails.userFirstName,
                candidateDetails.userLastName || candidateDetails.userLastName,
              )
            }}
          </h1>
          <h3 v-if="candidateDetails.interCourseofStudies" class="mt-2 text-2xl text-gray-500">
            {{ candidateDetails.interCourseofStudies }}
          </h3>
        </div>
      </section>
      <!-- PERSONAL INFO -->
      <CandidateDossierSubHeading :headingText="$t('global.candidate.personalInfo')" />
      <section class="mb-10 grid grid-cols-2 pl-10 print:pl-0">
        <div v-for="(value, key) in candidateData.personalInfo" :key="key" class="flex p-2">
          <p class="text-lg font-bold">{{ $t(PERSONAL_INFO_LABELS[key]) }}:&nbsp;</p>
          <p class="text-lg">{{ value && LIST_VALUES.includes(key) ? $t(value) : value }}</p>
        </div>
      </section>
      <!-- EXPERIENCE -->
      <div>
        <CandidateDossierSubHeading :headingText="$t('global.candidate.experience')" />
        <CandidateDossierExperience :experience="candidateData.experience" />
      </div>
      <!-- EDUCATION -->
      <div>
        <CandidateDossierSubHeading :headingText="$t('global.candidate.education')" />
        <CandidateDossierEducation :education="candidateData.education" />
      </div>
      <!-- LANGUAGES AND SKILLS -->
      <div class="print:break-inside-avoid">
        <CandidateDossierSubHeading :headingText="$t('global.candidate.skillsLangs')" />
        <section class="mb-10">
          <CandidateDossierSkills :skills="candidateData.skills" />
          <CandidateDossierLanguages :languages="candidateData.languages" />
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PageState } from '~/ts/types/general.types'

// TODO
// Precire section
// PrimeProgressBar color (Languages component)
// Print format using linebreaks if needed to keep print

definePageMeta({
  layout: 'base-dossier-layout',
})

const route = useRoute()
const internalRef = route.query.ref

const { getInfo, getDetailsById, getDetails } = useCandidateStore()
const { candidateInfo, isLoading, candidateDetails } = storeToRefs(useCandidateStore())
// const candidateDetails = ref<any>(null)
const pageState = ref<PageState>('loading')

const candidateData = computed(() => {
  return {
    personalInfo: {
      careerStage: candidateDetails.value?.careerStage,
      education: candidateDetails.value?.interHigestGraduation,
      dateOfBirth: formatDateToIsoString(candidateDetails.value?.candidateDOB),
      phone: candidateDetails.value?.cTelephone,
      email: candidateInfo.value?.email,
      nationality: candidateDetails.value?.candidateNationality,
      address: candidateDetails.value?.cAddress,
    },
    experience: candidateDetails.value?.canPracExp || [],
    education: candidateDetails.value?.canEdu || [],
    languages: candidateDetails.value?.canLang || [],
    skills: candidateDetails.value?.canSkill || [],
  }
})

// Career stage, graduation and nationality are stored as English list values, which the locale's
// lists translate (as on the profile card).
const PERSONAL_INFO_LABELS = {
  careerStage: 'candidate.dashboard.inputs.careerStageLabel',
  education: 'global.candidate.education',
  dateOfBirth: 'candidate.dashboard.inputs.dobLabel',
  phone: 'candidate.dashboard.inputs.phoneLabel',
  email: 'candidate.settings.Email',
  nationality: 'candidate.dashboard.inputs.nationalityLabel',
  address: 'candidate.dashboard.inputs.addressLabel',
} as const
const LIST_VALUES: string[] = ['careerStage', 'education', 'nationality']

const print = () => window.print()

onMounted(async () => {
  try {
    if (route.query.id) {
      const fetchedDetailsById = await getDetailsById(route.query.id as string, false)
      if (!fetchedDetailsById) {
        pageState.value = 'error'
        return console.error('Details not found for the given ID')
      }
      candidateDetails.value = fetchedDetailsById
    } else {
      const fetchedInfo = await getDetails()
      if (!fetchedInfo?._id?.$oid) {
        pageState.value = 'error'
        return console.error('No valid ID found in info')
      }
      // candidateDetails.value = fetchedInfo
    }

    pageState.value = 'ready'
  } catch (e) {
    console.error('Error fetching data:', e)
    pageState.value = 'error'
  }
})
</script>
