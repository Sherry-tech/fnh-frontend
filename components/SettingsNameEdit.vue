<template>
  <form @submit.prevent="updateName">
    <div class="mb-8 text-xl font-semibold">{{ $t('candidate.settings.name') }}</div>
    <div class="mb-8">{{ $t('candidate.settings.nameText') }}</div>

    <div class="mb-4 grid grid-cols-12 gap-2">
      <div class="col-span-12 flex items-center font-semibold sm:col-span-4">
        {{ $t('candidate.settings.namePlaceholder1') }}
      </div>
      <BaseInput
        name="firstName"
        class="col-span-12 sm:col-span-3"
        :placeholder="$t('candidate.settings.namePlaceholder1')"
        type="text"
      />
    </div>

    <div class="mb-4 grid grid-cols-12 gap-2">
      <div class="col-span-12 flex items-center font-semibold sm:col-span-4">
        {{ $t('candidate.settings.namePlaceholder2') }}
      </div>
      <BaseInput
        name="lastName"
        class="col-span-12 sm:col-span-3"
        :placeholder="$t('candidate.settings.namePlaceholder2')"
        type="text"
      />
    </div>

    <div class="flex items-center justify-end gap-4">
      <BaseButton @click="$emit('toggleEdit', 'nameEdit')">{{ $t('global.buttons.cancel') }}</BaseButton>
      <BaseButton type="submit" severity="secondary" :loading="isNameUpdating">{{
        $t('global.buttons.save')
      }}</BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const emit = defineEmits(['toggleEdit'])

const auth = useAuthStore()
const candidateStore = useCandidateStore()
const isNameUpdating = ref<boolean>(false)
const recruiterStore = useRecruiterStore()
const { firstName, lastName, isCandidate } = defineProps<{
  firstName: string | undefined
  lastName: string | undefined
  isCandidate: boolean
}>()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      firstName: yup.string().min(2).max(30).default(firstName).alpha_spaces().required(),
      lastName: yup.string().min(2).max(30).default(lastName).alpha_spaces().required(),
    }),
  ),
})

const updateName = handleSubmit(async values => {
  try {
    isNameUpdating.value = true
    await auth.updateName(values)
    if (isCandidate) {
      await candidateStore.getInfo()
    } else {
      await recruiterStore.getInfo()
    }
    emit('toggleEdit', 'nameEdit')
    isNameUpdating.value = false
  } catch (e) {
    isNameUpdating.value = false
  }
})
</script>
