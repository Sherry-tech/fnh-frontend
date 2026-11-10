<template>
  <div class="grid gap-6">
    <CandidateDashboardProfile
      :isEditable="true"
      :candidate-details="candidateDetails"
      :isVideoProcessing="isProcessing"
    >
      <template #actions="{ toggleVisible, edit }">
        <div class="absolute right-0">
          <BaseIcon
            v-tooltip.top="$t('candidate.dashboard.profile.share')"
            class="mr-2 cursor-pointer text-2xl prime-share-alt"
            @click="toggleVisible(true)"
          />
          <NuxtLink external target="_blank" to="/candidate/dossier">
            <i
              v-tooltip.top="$t('candidate.dashboard.profile.viewDossier')"
              name=""
              class="iconify mr-2 cursor-pointer text-2xl prime-print"
            />
          </NuxtLink>
          <BaseIcon
            v-tooltip.top="$t('global.general.edit')"
            class="cursor-pointer text-2xl prime-pencil"
            @click="edit"
          />
        </div>
      </template>
    </CandidateDashboardProfile>
    <CandidateDashboardSkills :isEditable="true" :candidate-skills="candidateDetails?.canSkill" />
    <CandidateDashboardExperience :isEditable="true" :candidate-experience="candidateDetails?.canPracExp" />
    <CandidateDashboardEducation :isEditable="true" :candidate-education="candidateDetails?.canEdu" />
    <CandidateDashboardLanguages :isEditable="true" :candidate-languages="candidateDetails?.canLang" />
    <CandidateDashboardCertificates
      :isEditable="true"
      :isPFEnabled="!!isPFEnabled"
      :candidate-docs="candidateDetails?.canDocs"
      :candidate-details="candidateDetails!"
    />
  </div>
</template>

<script setup lang="ts">
const { candidateDetails } = storeToRefs(useCandidateStore())
// Shows the "processing" state on the profile video (and polls for the finished
// one) after the candidate wraps up the profile-video flow.
const { isProcessing } = useProfileVideoProcessing()
const isPFEnabled = computed(() => {
  if (candidateDetails.value?.corporateInfo && candidateDetails.value?.corporateInfo[0])
    return candidateDetails.value?.corporateInfo[0].progressFlowEnabled
  else return false
})
</script>
