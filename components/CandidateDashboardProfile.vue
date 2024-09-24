<template>
  <div v-auto-animate>
    <CandidateDashboardProfileInfoEdit 
      v-if="isEditing" 
      :candidateDetails="candidateDetails" 
      @close="toggleEdit" />
    <CandidateDashboardProfileInfo
      v-else
      :isEditable="isEditable"
      :candidateDetails="candidateDetails"
      @edit="toggleEdit"
    />
  </div>
</template>
<script setup lang="ts">
import type { CandidateDetailsResponse } from '~/ts/types/candidate.types'

defineProps<{
  isEditable: boolean
  candidateDetails?: CandidateDetailsResponse
}>()
const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}
</script>
