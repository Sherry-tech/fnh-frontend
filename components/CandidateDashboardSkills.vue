<template>
  <div>
    <BaseSection :title="$t('candidate.dashboard.skills.title')" border>
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="cursor-pointer text-2xl prime-plus" @click="toggleEdit" />
        <BaseIcon v-if="isEditing" class="cursor-pointer text-2xl prime-times" @click="toggleEdit" />
      </template>

      <div v-if="!candidateSkills" class="flex gap-4">
        <BaseSkeleton v-for="i in 3" :key="i" class="min-h-10 max-w-32 rounded-2xl" />
      </div>
      <div v-else v-auto-animate class="flex flex-row flex-wrap gap-4">
        <BaseChip
          v-for="skill in candidateSkills"
          :key="skill._id.$oid"
          :removable="isEditing"
          @remove="removeSkill(skill._id.$oid)"
          >{{ skill.skillLabel }}</BaseChip
        >
        <form v-if="isEditing" class="flex items-center" @submit.prevent="addNewSkill">
          <BaseInput
            v-model="newSkill"
            name="skill"
            type="text"
            :placeholder="$t('candidate.dashboard.inputs.skillInput')"
            class="max-w-52"
          />
          <BaseButton type="submit" class="ml-4" severity="secondary">{{ $t('global.buttons.add') }}</BaseButton>
        </form>
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import type { AddSkillPayload, CandidateSkill } from '~/ts/types/candidate.types'

const { addSkill, deleteSkill, getDetails, getDetailsById } = useCandidateStore()
// storeToRefs is required here: destructuring these off the store snapshots their
// value at setup time (candidateDetailsById is still undefined then), which drops
// candidateEmail from the payload and makes the API reject recruiter edits with 403.
const { candidateDetailsById } = storeToRefs(useCandidateStore())
const { isRecruiter } = storeToRefs(useAuthStore())
const route = useRoute('candidate-profile-id')
const { recruiterInfo } = storeToRefs(useRecruiterStore())

const props = defineProps<{
  isEditable: boolean
  candidateSkills?: CandidateSkill[]
}>()

const { t } = useI18n()
const { showWarning } = useMetruToast()

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

const newSkill = ref('')

const { handleSubmit, resetForm } = useForm<{ skill: string }>()

const addNewSkill = handleSubmit(async values => {
  try {
    const skillLabel = values.skill?.trim()
    if (!skillLabel) return

    // skills are compared case-insensitively so "rt" and "RT" can't both exist
    const isDuplicate = props.candidateSkills?.some(
      skill => skill.skillLabel.trim().toLowerCase() === skillLabel.toLowerCase(),
    )
    if (isDuplicate) {
      showWarning({ message: t('candidate.dashboard.skills.duplicateSkill') })
      return
    }

    const payload: AddSkillPayload = { skillLabel }
    if (isRecruiter.value) payload.candidateEmail = candidateDetailsById.value?.userEmail
    await addSkill(payload)
    if (isRecruiter.value) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    else await getDetails({ disableLoader: true })
    resetForm()
    newSkill.value = ''
  } catch (e) {
    console.error(e)
  }
})

const removeSkill = async (id: string) => {
  const payload: { skillId: string; candidateEmail?: string } = { skillId: id }
  if (isRecruiter.value) payload.candidateEmail = candidateDetailsById.value?.userEmail
  await deleteSkill(payload)
  if (isRecruiter.value) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
  else await getDetails({ disableLoader: true })
}
</script>
