<template>
  <div>
    <BaseSection :title="$t('candidate.dashboard.certificates.title')" border>
      <template v-if="isEditable && !isPFEnabled" #icons>
        <BaseIcon v-if="!isEditing" class="cursor-pointer text-2xl prime-plus" @click="toggleEdit" />
        <BaseIcon v-if="isEditing" class="cursor-pointer text-2xl prime-times" @click="toggleEdit" />
      </template>
      <div v-if="!isPFEnabled">
        <CandidateDashboardCertificatesEdit v-if="isEditing" @close="toggleEdit" />
        <div v-else class="grid grid-cols-10 gap-4">
          <PdfViewer
            v-for="doc in candidateDocs"
            :key="doc?._id?.$oid"
            :isEditable="isEditable"
            :document="doc"
            class="col-span-4 sm:col-span-2"
          />
        </div>
      </div>
      <div v-else>
        <ProgressFlow :candidateView="isCandidate" :candidateDetails="candidateDetails!" />
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { CandidateDetailsByIdResponse, CandidateDetailsResponse, CandidateDoc } from '~/ts/types/candidate.types'

defineProps<{
  isEditable: boolean
  candidateDocs?: CandidateDoc[]
  isPFEnabled?: boolean
  candidateDetails?: CandidateDetailsByIdResponse | CandidateDetailsResponse
}>()

const { userType } = storeToRefs(useAuthStore())

const isCandidate = computed(() => {
  return userType.value === 'Candidate'
})

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}
</script>
