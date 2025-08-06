<template>
  <div>
    <BaseSection :title="$t('candidate.dashboard.education.title')" border>
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="cursor-pointer text-2xl prime-plus" @click="handleAdd" />
        <BaseIcon v-if="isEditing" class="cursor-pointer text-2xl prime-times" @click="toggleEdit" />
      </template>
      <CandidateDashboardEducationEdit v-if="isEditing" :education="selectedEducation" @close="toggleEdit" />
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
          <CandidateDashboardEducationDetail
            :candidateEducation="slotProps"
            :isEditable="isEditable"
            @edit="handleEdit"
          />
        </template>
      </BaseTimeline>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { CandidateEducation } from '~/ts/types/candidate.types'

const props = defineProps<{
  isEditable: boolean
  candidateEducation?: CandidateEducation[]
}>()

const { $dayjs } = useNuxtApp()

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
  if (!props.candidateEducation) return
  const experience = [...props.candidateEducation]
  const sorted = experience.sort((a, b) => {
    const prevEndDate =
      a.courseToMonth === '-1' || a.courseToMonth === ''
        ? $dayjs().unix()
        : $dayjs(`${a.courseToMonth}/${a.courseToYear}`, 'MM/YYYY').unix()
    const nextEndDate = $dayjs(`${b.courseToMonth}/${b.courseToYear}`, 'MM/YYYY').unix()
    return nextEndDate - prevEndDate
  })

  return sorted
})
</script>
