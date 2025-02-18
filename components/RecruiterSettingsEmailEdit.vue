<template>
  <form @submit.prevent="updateEmail">
    <div class="mb-8 text-xl font-semibold">{{ $t('recruiter.settings.Email') }}</div>
    <div class="mb-8">
      {{ $t('recruiter.settings.emailText') }}: <span class="font-semibold">{{ email }}</span>
    </div>
    <div class="mb-4 grid grid-cols-12 gap-2 sm:grid-rows-1">
      <div class="col-span-12 flex items-center font-semibold sm:col-span-4">
        {{ $t('recruiter.settings.emailLabel') }}
      </div>
      <BaseInput
        class="col-span-12 sm:col-span-3"
        name="email"
        :placeholder="$t('recruiter.settings.emailPlaceholder')"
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
const recruiterStore = useRecruiterStore()

const isEmailUpdating = ref<boolean>(false)
const emit = defineEmits(['toggleEdit'])

const { email } = defineProps<{
  email: string | undefined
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
    await auth.updateRecruiterEmail(values)
    await recruiterStore.getInfo()
    emit('toggleEdit', 'emailEdit')
    isEmailUpdating.value = false
  } catch (e) {
    isEmailUpdating.value = false
    console.error('email update error:', e)
  }
})
</script>
