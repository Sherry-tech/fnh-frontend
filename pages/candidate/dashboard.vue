<template>
  <div class="grid gap-6">
    <CandidateDashboardProfile :isEditable="true" :candidate-details="candidateDetails" />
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
const isPFEnabled = computed(() => {
  if (candidateDetails.value?.corporateInfo && candidateDetails.value?.corporateInfo[0])
    return candidateDetails.value?.corporateInfo[0].progressFlowEnabled
  else return false
})
</script>
