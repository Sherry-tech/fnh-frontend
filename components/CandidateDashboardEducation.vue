<template>
  <div>
    <BaseSection :title="$t('Education')">
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="prime-plus cursor-pointer text-2xl" @click="handleAdd" />
        <BaseIcon v-if="isEditing" class="prime-times cursor-pointer text-2xl" @click="toggleEdit" />
      </template>
      <CandidateDashboardEducationEdit v-if="isEditing" :education="selectedEducation" @close="toggleEdit"/>
      <BaseTimeline v-else :value="sortedEducation">
        <template #opposite="slotProps">
          <p class="text-center text-sm font-semibold">
            {{ getCourseDuration(slotProps).formattedYears }}
          </p>
          <p class="text-center text-sm font-semibold">
            {{ getCourseDuration(slotProps).formattedMonths }}
          </p>
        </template>
        <template #content="slotProps">
          <CandidateDashboardEducationDetail :candidateEducation="slotProps" :isEditable="isEditable" @edit="handleEdit" />
        </template>
      </BaseTimeline>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { CandidateEducation } from '~/ts/types/candidate.types';

defineProps<{
  isEditable: boolean
}>()

const { $dayjs } = useNuxtApp()
const { candidateDetails } = storeToRefs(useCandidateStore())

const selectedEducation = ref<CandidateEducation>()

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

const handleEdit = (experience?: CandidateEducation) => {
  selectedEducation.value = experience
  toggleEdit()
}

const handleAdd = () => {
  selectedEducation.value = undefined
  toggleEdit()
}

const sortedEducation = computed(() => {
  if(!candidateDetails.value?.canEdu) return
  const experience = [...candidateDetails.value.canEdu]
  const sorted = experience.sort((a, b) => {
    const prevEndDate = $dayjs(`${a.courseToMonth}/${a.courseToYear}`, 'MM/YYYY').unix()
    const nextStartDate = $dayjs(`${b.courseFromMonth}/${b.courseFromYear}`, 'MM/YYYY').unix()
    return nextStartDate - prevEndDate
  })

  return sorted
})
</script>
