<template>
  <form @submit.prevent="updatePassword">
    <div class="mb-8 text-xl font-semibold">{{ $t('candidate.settings.Password') }}</div>
    <div class="mb-8">{{ $t('candidate.settings.passwordText') }}</div>

    <div class="mb-4 grid grid-cols-8 grid-rows-2 gap-2 sm:grid-rows-1">
      <div class="col-span-6 flex items-center font-semibold sm:col-span-3">{{ $t('candidate.settings.oldP') }}</div>
      <BaseInput
        class="col-span-6 sm:col-span-3"
        name="Old password"
        :placeholder="$t('candidate.settings.oldP')"
        type="password"
      />
    </div>

    <div class="mb-4 grid grid-cols-8 grid-rows-2 gap-2 sm:grid-rows-1">
      <div class="col-span-6 flex items-center font-semibold sm:col-span-3">{{ $t('candidate.settings.newP') }}</div>
      <BaseInput
        class="col-span-6 sm:col-span-3"
        name="New password"
        :placeholder="$t('candidate.settings.newP')"
        type="password"
      />
    </div>

    <div class="mb-4 grid grid-cols-8 grid-rows-2 gap-2 sm:grid-rows-1">
      <div class="col-span-6 flex items-center font-semibold sm:col-span-3">
        {{ $t('candidate.settings.confirmP') }}
      </div>
      <BaseInput
        class="col-span-6 sm:col-span-3"
        name="Confirm password"
        :placeholder="$t('candidate.settings.confirmP')"
        type="password"
      />
    </div>

    <span class="mt-2"
      >{{ $t('candidate.settings.resetPasswordQuestion')
      }}<NuxtLink to="/signup/forgotPassword" class="text-primary-500">{{
        $t('candidate.settings.forgorPasswordLinkText')
      }}</NuxtLink></span
    >

    <div class="flex items-center justify-end gap-4">
      <BaseButton @click="$emit('toggleEdit', 'passwordEdit')">{{ $t('candidate.settings.cancel') }}</BaseButton>
      <BaseButton type="submit">{{ $t('candidate.settings.save') }}</BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { t } = useI18n()
const auth = useAuthStore()
const candidateStore = useCandidateStore()
const isResettingPassword = ref<boolean>(false)
const emit = defineEmits(['toggleEdit'])

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      'Old password': yup.string().min(5).max(30).no_spaces().required(),
      'New password': yup.string().min(5).max(30).no_spaces().required(),
      'Confirm password': yup
        .string()
        .min(5)
        .max(30)
        .no_spaces()
        .required()
        .is_password_equal('New password', t('candidate.settings.passwordNotMatch')),
    }),
  ),
})

const updatePassword = handleSubmit(async values => {
  try {
    isResettingPassword.value = true
    await auth.resetPassword({
      previousPassword: values['Old password'],
      newPassword: values['New password'],
    })
    await candidateStore.getInfo()
    emit('toggleEdit', 'passwordEdit')
    isResettingPassword.value = false
  } catch (e) {
    isResettingPassword.value = false
    console.error('reset password error', e)
  }
})
</script>
