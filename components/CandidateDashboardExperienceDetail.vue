<template>
  <div class="relative mb-12" >
    <div class="absolute right-0 -top-2">
      <BaseIcon v-if="!isExpanded" class="ph-caret-down mr-2 cursor-pointer text-2xl" @click="isExpanded = !isExpanded" />
      <BaseIcon v-if="isExpanded" class="ph-caret-up text-2xl cursor-pointer mr-2" @click="isExpanded = !isExpanded"/>
      <BaseIcon v-if="isEditable" class="prime-pencil cursor-pointer text-2xl" @click="edit" />
    </div>
    <p class="mb-2 text-lg font-semibold leading-4 text-secondary-500">
      {{ formatTimeRange(candidatePracticalExp.fromMonth, candidatePracticalExp.fromYear, candidatePracticalExp.toMonth, candidatePracticalExp.toYear) }}
    </p>
    <p class="text-xl font-semibold">{{ candidatePracticalExp.position }}</p>
    <p class="text-surface-500">{{ candidatePracticalExp.companyName }}</p>
    <p class="text-surface-500">{{ candidatePracticalExp.focus }}</p>
    <div v-auto-animate>
      <div v-if="isExpanded" class="mt-3 grid grid-cols-1 sm:grid-cols-2" >
        <p class="col-span-1 text-surface-500">
          <span class="font-semibold text-surface-600">Industry: </span>{{ $t(candidatePracticalExp.industry) }}
        </p>
        <p class="col-span-1 text-surface-500">
          <span class="font-semibold text-surface-600">Field of Activity: </span>{{ $t(candidatePracticalExp.fieldOfActivity) }}
        </p>
        <p class="col-span-1 text-surface-500">
          <span class="font-semibold text-surface-600">Number of Employees: </span>{{ $t(candidatePracticalExp.numberofEmployees) }}
        </p>
        <p class="col-span-1 text-surface-500">
          <span class="font-semibold text-surface-600">Career Stage: </span>{{ $t(candidatePracticalExp.careerStage) }}
        </p>
        <p class="col-span-1 text-surface-500">
          <span class="font-semibold text-surface-600">Type of Employment: </span>{{ $t(candidatePracticalExp.employmentType) }}
        </p>
        <p class="col-span-1 text-surface-500">
          <span class="font-semibold text-surface-600">Website: </span>{{ candidatePracticalExp.website }}
        </p>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { CandidatePracticalExp } from '~/ts/types/candidate.types'

const props = defineProps<{
  isEditable: boolean
  candidatePracticalExp: CandidatePracticalExp
}>()

const emit = defineEmits<{
  edit: [value: CandidatePracticalExp]
}>()

const isExpanded = ref(false)

const edit = () => {
  emit('edit', props.candidatePracticalExp)
}
</script>
