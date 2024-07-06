<template>
  <div class="w-[1280px] sm:mx-0 md:mx-0 lg:mx-auto print:w-full">
    <div v-if="pageState === 'loading'" class="flex h-full w-full items-center justify-center">
      <BaseProgressSpinner strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="flex h-full w-full items-center justify-center">
      {{ $t('global.error.noData') }}
    </div>
    <!-- CANDIDATE DOSSIER -->
    <div
      v-if="candidateDetails && candidateInfo"
      class="relative mx-auto mb-16 mt-8 rounded-lg bg-white p-8 shadow-xl sm:w-full md:w-full lg:w-3/4 print:mx-0 print:mb-0 print:w-full print:p-0 print:shadow-none"
    >
      <!-- PRINT BUTTON -->
      <BaseButton
        rounded
        icon="pi pi-print text-3xl"
        class="fixed bottom-4 right-4 p-7 shadow-sm sm:fixed sm:bottom-4 md:fixed md:top-4 lg:absolute lg:top-4 print:hidden"
        @click="print"/>
      <!-- COMPANY RELATED HEADER -->
      <section class="pl-10 flex justify-between print:pl-0">
        <h2 v-if="internalRef" class="text-xl text-gray-500">{{ $t('global.candidate.reference') }}: {{ internalRef }}
        </h2>
        <img
          v-if="candidateDetails.corporateInfo?.[0].companyLogo" :src="candidateDetails.corporateInfo[0].companyLogo"
          alt="Company logo" class="mb-6 mr-10 h-24 w-24 print:h-12 print:w-12 print:mr-0" loading="lazy"
        >
      </section>
      <!-- DOSSIER HEADER -->
      <section class="flex items-center space-x-14 pb-10 pl-10 print:pl-0">
        <img
          :src="candidateDetails.cProfilePic ?? defaultImg"
          alt="candidate-picture"
          class="mt-4 h-56 w-56 rounded-full border-4 border-solid border-secondary-500 print:h-44 print:w-44"
          loading="lazy">
        <div>
          <h1 class="text-5xl print:text-4xl">
            {{ formatFullName(candidateInfo.firstName, candidateInfo.lastName) }}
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
          <p class="text-lg font-bold">{{ camelCaseToSentenceCase(key) }}:&nbsp;</p>
          <p class="text-lg">{{ value }}</p>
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
import type { CandidateDetailsResponse, CandidateInfoResponse } from '~/ts/types/candidate.types'
import type { PageState } from '~/ts/types/general.types'
import defaultImg from '~/assets/images/user/default-pic.png'

// TODO
// Precire section
// PrimeProgressBar color (Languages component)

 definePageMeta({
  layout: 'base-layout',
})

const route = useRoute()
const internalRef = route.query.ref

const { getInfo, getDetailsById } = useCandidateStore()

const candidateInfo = ref<CandidateInfoResponse>()
const candidateDetails = ref<CandidateDetailsResponse>()
const pageState = ref<PageState>('loading')

const candidateData = computed(() => {
  return {
    personalInfo: {
      careerStage: candidateDetails.value?.careerStage,
      education: candidateDetails.value?.interHigestGraduation,
      dateOfBirth: formatDateToISOstring(candidateDetails.value?.candidateDOB),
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

const print = () => window.print()

onMounted(async () => {
  try {
    const fetchedInfo = await getInfo()
    if (!fetchedInfo?._id?.$oid) {
      pageState.value = 'error'
      return console.error('No valid ID found in info')
    }
    candidateInfo.value = fetchedInfo
    const fetchedDetailsById = await getDetailsById(fetchedInfo._id.$oid)
    if (!fetchedDetailsById) {
      pageState.value = 'error'
      return console.error('Details not found for the given ID')
    }
    candidateDetails.value = fetchedDetailsById
    pageState.value = 'ready'
  } catch (e) {
    console.error('Error fetching data:', e)
    pageState.value = 'error'
  }
})
</script>

<style>
.custom-class {
  width: 1280px;
	margin-right: auto;
	margin-left: auto;
}

@media print {
	.custom-class {
		width: 100%;
	}
}
</style>
