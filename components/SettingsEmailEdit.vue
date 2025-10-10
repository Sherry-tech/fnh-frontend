<template>
  <form @submit.prevent="updateEmail">
    <div class="mb-8 text-xl font-semibold">{{ $t('candidate.settings.Email') }}</div>
    <div class="mb-8">
      {{ $t('candidate.settings.emailText') }}: <span class="font-semibold">{{ email }}</span>
    </div>
    <div class="mb-4 grid grid-cols-12 gap-2 sm:grid-rows-1">
      <div class="col-span-12 flex items-center font-semibold sm:col-span-4">
        {{ $t('candidate.settings.emailLabel') }}
      </div>
      <BaseInput
        class="col-span-12 sm:col-span-3"
        name="email"
        :placeholder="$t('candidate.settings.emailPlaceholder')"
        type="text"
      />
    </div>

    <div class="flex items-center justify-end gap-4">
      <BaseButton @click="$emit('toggleEdit', 'emailEdit')">{{ $t('global.buttons.cancel') }}</BaseButton>
      <BaseButton type="submit" severity="secondary">{{ $t('global.buttons.save') }}</BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()
const candidateStore = useCandidateStore()
const recruiterStore = useRecruiterStore()
const isEmailUpdating = ref<boolean>(false)
const emit = defineEmits(['toggleEdit'])

const { email, isCandidate } = defineProps<{
  email: string | undefined
  isCandidate: boolean
}>()

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().default(email).required().lowercase(),
    }),
  ),
})

const updateEmail = handleSubmit(async values => {
  try {
    isEmailUpdating.value = true
    if (isCandidate) {
      await auth.updateCandidateEmail(values)
      await candidateStore.getInfo()
    } else {
      await auth.updateRecruiterEmail(values)
      await recruiterStore.getInfo()
    }

    emit('toggleEdit', 'emailEdit')
    isEmailUpdating.value = false
  } catch (e) {
    isEmailUpdating.value = false
    console.error('email update error:', e)
  }
})
</script>
