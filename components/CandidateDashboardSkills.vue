<template>
  <div>
    <BaseSection :title="$t('Skills')">
      <template v-if="isEditable" #icons>
        <BaseIcon v-if="!isEditing" class="prime-plus cursor-pointer text-2xl" @click="toggleEdit" />
        <BaseIcon v-if="isEditing" class="prime-times cursor-pointer text-2xl" @click="toggleEdit" />
      </template>

      <div v-if="isLoading" class="flex gap-4">
        <BaseSkeleton v-for="i in 3" :key="i" class="min-h-10 max-w-32 rounded-2xl" />
      </div>
      <div v-else v-auto-animate class="flex flex-row flex-wrap gap-4">
        <BaseChip
          v-for="skill in candidateDetails?.canSkill"
          :key="skill._id.$oid"
          :removable="isEditing"
          @remove="removeSkill(skill._id.$oid)"
          >{{ skill.skillLabel }}</BaseChip
        >
        <form v-if="isEditing" class="flex items-center" @submit.prevent="addNewSkill">
          <BaseInput v-model="skill" name="skill" type="text" placeholder="Add skill" class="max-w-52" />
          <BaseButton type="submit" class="ml-4" severity="secondary">{{$t('Add')}}</BaseButton>
        </form>
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
const { addSkill, deleteSkill, getDetails } = useCandidateStore()
const { candidateDetails, isLoading } = storeToRefs(useCandidateStore())

defineProps<{
  isEditable: boolean
}>()

const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

const { handleSubmit } = useForm<{ skill: string }>()

const addNewSkill = handleSubmit(async values => {
  try {
    await addSkill({ skillLabel: values.skill })
    await getDetails({ disableLoader: true })
  } catch (e) {
    console.error(e)
  }
})

const removeSkill = async (id: string) => {
  await deleteSkill(id)
  await getDetails({ disableLoader: true })
}

const skill = ref('')
</script>
