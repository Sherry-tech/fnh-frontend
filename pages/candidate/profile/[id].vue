<template>
  <div>
    <div v-if="candidateDetails?.profileSharing" class="container mx-auto grid w-4/5 min-w-[360px] gap-6">
      <CandidateDashboardProfile :isEditable="false" />
      <CandidateDashboardSkills :isEditable="false" />
      <CandidateDashboardExperience :isEditable="false" />
      <CandidateDashboardEducation :isEditable="false" />
      <CandidateDashboardLanguages :isEditable="false" />
      <CandidateDashboardCertificates :isEditable="false" />
    </div>
    <div v-else>
      <div class="flex items-center justify-center h-screen">
        <BaseProgressSpinner v-if="isLoading" strokeWidth="8"/>
        <div v-else class="text-center">
          <BaseIcon class="ph-smiley-sad text-8xl text-primary-500 mb-4"/>
          <h1 class="mb-4 text-3xl font-bold tracking-tight text-surface-700 md:text-4xl">{{ $t('Profile not public') }}</h1>
          <p class="mb-4 text-xl font-light text-surface-800">{{ $t('This user has not shared the profile publicly') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'base-footer-layout',
})

const route = useRoute('candidate-profile-id')
const { getDetailsById } = useCandidateStore()
const { candidateDetails, isLoading } = storeToRefs(useCandidateStore())
getDetailsById(route.params.id)
</script>
