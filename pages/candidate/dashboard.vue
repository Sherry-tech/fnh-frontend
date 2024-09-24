<template>
  <div class="grid gap-6">
    <CandidateDashboardProfile :isEditable="true" :candidate-details="candidateDetails" />
    <CandidateDashboardSkills :isEditable="true" :candidate-skills="candidateDetails?.canSkill" />
    <CandidateDashboardExperience :isEditable="true" :candidate-experience="candidateDetails?.canPracExp" />
    <CandidateDashboardEducation :isEditable="true" :candidate-education="candidateDetails?.canEdu" />
    <CandidateDashboardLanguages :isEditable="true" :candidate-languages="candidateDetails?.canLang" />
    <CandidateDashboardCertificates :isEditable="true" :candidate-docs="candidateDetails?.canDocs" />
  </div>
</template>

<script setup lang="ts">
const { candidateDetails } = storeToRefs(useCandidateStore())
</script>
