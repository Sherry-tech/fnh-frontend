<template>
  <div>
    <BaseSection :title="$t('candidate.dashboard.certificates.title')">
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="prime-plus cursor-pointer text-2xl" @click="toggleEdit" />
        <BaseIcon v-if="isEditing" class="prime-times cursor-pointer text-2xl" @click="toggleEdit" />
      </template>
      <CandidateDashboardCertificatesEdit v-if="isEditing" @close="toggleEdit"/>
      <div v-else class="grid grid-cols-10 gap-4">
        <PdfViewer
          v-for="doc in candidateDocs"
          :key="doc._id.$oid"
          :isEditable="isEditable"
          :document="doc"
          class="col-span-4 sm:col-span-2"
        />
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { CandidateDoc } from '~/ts/types/candidate.types';

defineProps<{
  isEditable: boolean
  candidateDocs?: CandidateDoc[]
}>()

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}
</script>
