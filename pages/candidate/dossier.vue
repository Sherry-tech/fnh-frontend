<template>
  <div class="mb-20 print:mb-0 print:w-full">
    <div v-if="pageState === 'loading'" class="flex h-full w-full items-center justify-center">
      <BaseProgressSpinner strokeWidth="8" />
    </div>
    <div v-if="pageState === 'error'" class="flex h-full w-full items-center justify-center">
      {{ $t('global.error.noData') }}
    </div>
    <!-- CANDIDATE DOSSIER -->
    <div
      v-if="candidateDetails && candidateInfo"
      class="mx-auto mt-6 max-w-[460px] p-2 shadow-lg md:mb-24 md:mt-20 md:max-w-[720px] md:p-6 lg:max-w-[920px] lg:p-12 print:mx-0 print:mb-0 print:w-full print:max-w-none print:p-0 print:shadow-none"
    >
      <!-- PRINT BUTTON -->
      <BaseButton
        rounded
        icon="pi pi-print text-3xl"
        class="fixed bottom-4 right-4 z-10 p-7 shadow-md print:hidden"
        @click="print"
      />
      <!-- COMPANY RELATED HEADER -->
      <section class="flex justify-between">
        <h2 v-if="internalRef" class="text-xl text-gray-500">
          {{ $t('global.candidate.reference') }}: {{ internalRef }}
        </h2>
        <img
          v-if="candidateDetails.corporateInfo?.[0].companyLogo"
          :src="candidateDetails.corporateInfo[0].companyLogo"
          alt="Company logo"
          class="mb-6 mr-10 h-24 w-24 print:mr-0 print:h-12 print:w-12"
          loading="lazy"
        >
      </section>
      <!-- DOSSIER HEADER -->
      <section
        class="mb-4 flex items-center space-x-4 md:mb-10 md:space-x-10 lg:space-x-14 print:mb-10 print:space-x-10"
      >
        <img
          :src="candidateDetails.cProfilePic ?? defaultImg"
          alt="candidate-picture"
          class="h-28 w-28 rounded-full border-4 border-solid border-secondary-500 md:h-52 md:w-52 print:h-44 print:w-44"
          loading="lazy"
        >
        <div>
          <h1 class="print:text4xl text-xl md:text-4xl lg:text-5xl print:text-4xl">
            {{ formatFullName(candidateInfo.firstName, candidateInfo.lastName) }}
          </h1>
          <h3 v-if="candidateDetails.interCourseofStudies" class="text-gray-500 md:text-lg lg:text-3xl print:text-2xl">
            {{ candidateDetails.interCourseofStudies }}
          </h3>
        </div>
      </section>
      <!-- PERSONAL INFO -->
      <CandidateDossierSubHeading :headingText="$t('global.candidate.personalInfo')" />
      <section class="mx-2 mb-4 mt-2 grid grid-cols-2 lg:mb-10">
        <div v-for="(value, key) in candidateData.personalInfo" :key="key" class="mb-2 flex">
          <p class="mb-1 text-sm font-bold md:text-base lg:text-lg print:text-base">
            {{ camelCaseToSentenceCase(key) }}:&nbsp;
          </p>
          <p
            class="max-w-[120px] break-words text-sm leading-tight md:max-w-fit md:text-base md:leading-normal lg:text-lg print:max-w-fit print:break-normal print:text-base"
          >
            {{ value }}
          </p>
        </div>
      </section>
      <!-- EXPERIENCE -->
      <CandidateDossierSubHeading :headingText="$t('global.candidate.experience')" />
      <CandidateDossierExperience :experience="candidateData.experience" />
      <!-- EDUCATION -->
      <CandidateDossierSubHeading :headingText="$t('global.candidate.education')" />
      <CandidateDossierEducation :education="candidateData.education" />
      <!-- LANGUAGES AND SKILLS -->
      <div class="print:break-inside-avoid">
        <CandidateDossierSubHeading :headingText="$t('global.candidate.skillsLangs')" />
        <section class="mx-2 mb-4 mt-2 lg:grid lg:grid-cols-[320px_320px] print:grid print:grid-cols-[260px_260px]">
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
// Print format using linebreaks if needed to keep print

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
