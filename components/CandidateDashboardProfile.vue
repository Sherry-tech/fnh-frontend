<template>
  <div v-auto-animate>
    <CandidateDashboardProfileInfoEdit v-if="isEditing" :candidateDetails="candidateDetails" @close="toggleEdit" />
    <CandidateDashboardProfileInfo
      v-else
      :isEditable="isEditable"
      :candidateDetails="candidateDetails"
      @edit="toggleEdit"
    >
      <template #rating>
        <BaseRating :model-value="4" :stars="5" />
      </template>
      <template #actions="{ toggleVisible, edit }">
        <div class="absolute right-0">
          <BaseIcon class="mr-2 cursor-pointer text-2xl prime-share-alt" @click="toggleVisible(true)" />
          <NuxtLink external target="_blank" to="/candidate/dossier">
            <i name="" class="iconify mr-2 cursor-pointer text-2xl prime-print" />
          </NuxtLink>
          <BaseIcon class="cursor-pointer text-2xl prime-pencil" @click="edit" />
        </div>
      </template>
    </CandidateDashboardProfileInfo>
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
