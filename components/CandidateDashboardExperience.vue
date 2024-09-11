<template>
  <div>
    <BaseSection :title="$t('candidate.dashboard.experience.title')">
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="cursor-pointer text-2xl prime-plus" @click="handleAdd" />
        <BaseIcon v-if="isEditing" class="cursor-pointer text-2xl prime-times" @click="toggleEdit" />
      </template>
      <CandidateDashboardExperienceEdit v-if="isEditing" :experience="selectedExperience" @close="toggleEdit" />
      <BaseTimeline v-else :value="sortedExperience">
        <template #opposite="slotProps">
          <p class="text-center text-sm font-semibold">
            {{ getExperienceDuration(slotProps).formattedYears }}
          </p>
          <p class="text-center text-sm font-semibold">
            {{ getExperienceDuration(slotProps).formattedMonths }}
          </p>
        </template>
        <template #content="slotProps">
          <CandidateDashboardExperienceDetail
            :candidatePracticalExp="slotProps"
            :isEditable="isEditable"
            @edit="handleEdit"
          />
        </template>
      </BaseTimeline>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { CandidatePracticalExp } from '~/ts/types/candidate.types'

defineProps<{
  isEditable: boolean
}>()

const { $dayjs } = useNuxtApp()
const { candidateDetails } = storeToRefs(useCandidateStore())

const selectedExperience = ref<CandidatePracticalExp>()

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

const handleEdit = (experience?: CandidatePracticalExp) => {
  selectedExperience.value = experience
  toggleEdit()
}

const handleAdd = () => {
  selectedExperience.value = undefined
  toggleEdit()
}

const sortedExperience = computed(() => {
  if (!candidateDetails.value?.canPracExp) return
  const experience = [...candidateDetails.value.canPracExp]
  const sorted = experience.sort((a, b) => {
    const prevEndDate =
      a.toMonth === '-1' || a.toMonth === '' ? $dayjs().unix() : $dayjs(`${a.toMonth}/${a.toYear}`, 'MM/YYYY').unix()
    const nextEndDate = $dayjs(`${b.toMonth}/${b.toYear}`, 'MM/YYYY').unix()
    return nextEndDate - prevEndDate
  })

  return sorted
})
</script>
