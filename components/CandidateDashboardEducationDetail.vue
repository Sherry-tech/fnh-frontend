<template>
  <div class="relative mb-12" >
    <div class="absolute right-0 -top-2">
      <BaseIcon v-if="!isExpanded" class="ph-caret-down mr-2 cursor-pointer text-2xl" @click="isExpanded = !isExpanded" />
      <BaseIcon v-if="isExpanded" class="ph-caret-up text-2xl cursor-pointer mr-2" @click="isExpanded = !isExpanded"/>
      <BaseIcon v-if="isEditable" class="prime-pencil cursor-pointer text-2xl" @click="edit" />
    </div>
    <p class="mb-2 text-lg font-semibold leading-4 text-secondary-500">
      {{ formatTimeRange(candidateEducation.courseFromMonth, candidateEducation.courseFromYear, candidateEducation.courseToMonth, candidateEducation.courseToYear) }}
    </p>
    <p class="text-xl font-semibold">{{ candidateEducation.university }}</p>
    <p class="text-surface-500">{{ candidateEducation.graduationType }}</p>
    <div v-auto-animate>
    <p v-if="isExpanded" class="text-surface-500 mt-2">{{ candidateEducation.focus }}</p>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { CandidateEducation } from '~/ts/types/candidate.types'

const props = defineProps<{
  isEditable: boolean
  candidateEducation: CandidateEducation
}>()

const emit = defineEmits<{
  edit: [value: CandidateEducation]
}>()

const isExpanded = ref(false)

const edit = () => {
  emit('edit', props.candidateEducation)
}
</script>
