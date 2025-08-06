<template>
  <div>
    <div v-if="showProfile" class="grid gap-6">
      <CandidateDashboardProfile :isEditable="false" :candidate-details="candidateDetails" />
      <CandidateDashboardSkills :isEditable="false" :candidate-skills="candidateDetails?.canSkill" />
      <CandidateDashboardExperience :isEditable="false" :candidate-experience="candidateDetails?.canPracExp" />
      <CandidateDashboardEducation :isEditable="false" :candidate-education="candidateDetails?.canEdu" />
      <CandidateDashboardLanguages :isEditable="false" :candidate-languages="candidateDetails?.canLang" />
      <CandidateDashboardCertificates :isEditable="false" :candidate-docs="candidateDetails?.canDocs" />
    </div>
    <div v-else>
      <div class="flex h-screen items-center justify-center">
        <Loading v-for="i in 3" v-if="loading" />
        <div v-else class="text-center">
          <BaseIcon class="mb-4 text-8xl text-primary-500 ph-smiley-sad" />
          <h1 class="mb-4 text-3xl font-bold text-surface-700 md:text-4xl">{{ $t('Profile not public') }}</h1>
          <p class="mb-4 text-xl font-light text-surface-800">
            {{ $t('This user has not shared the profile publicly') }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CandidateDetailsByIdResponse } from '~/ts/types/candidate.types'

definePageMeta({
  layout: 'base-footer-layout',
})

const route = useRoute('candidate-profile-id')
const { getDetailsById } = useCandidateStore()
const loading = ref<boolean>(false)
const candidateDetails = ref<CandidateDetailsByIdResponse>()
// const { candidateDetails, isLoading } = storeToRefs(useCandidateStore())
onMounted(async () => {
  loading.value = true
  const details = await getDetailsById(route.params.id)
  candidateDetails.value = details
  loading.value = false
})

const showProfile = computed(() => {
  if (route.query.fromCM) return true
  return candidateDetails.value?.profileSharing
})
</script>
