<template>
  <div class="mb-8 text-xl font-semibold">{{ $t('candidate.settings.Password') }}</div>
  <form v-if="!forgetPassword">
    <div class="mb-8">{{ $t('candidate.settings.passwordText') }}</div>

    <div v-for="(field, index) in fields" :key="index" class="mb-4 grid grid-cols-12 grid-rows-2 gap-2 sm:grid-rows-1">
      <div class="col-span-12 flex items-center font-semibold sm:col-span-4">{{ field }}</div>
      <BaseInput class="col-span-12 sm:col-span-3" :name="field" :placeholder="field" type="password" />
    </div>

    <h3 class="my-4">
      {{ $t('candidate.settings.resetPasswordQuestion') }}
      <span class="ml-2 cursor-pointer text-primary-500" @click="forgetPassword = true">
        {{ $t('candidate.settings.forgorPasswordLinkText') }}
      </span>
    </h3>
  </form>

  <div class="w-80" v-else>
    <ForgotPassword :loginLink="false" @toggle="toggleForgetPassword" />
  </div>

  <div class="flex items-center justify-end gap-4">
    <BaseButton @click="$emit('toggleEdit', 'passwordEdit')">{{ $t('global.buttons.cancel') }}</BaseButton>
    <BaseButton v-if="!forgetPassword" @click="updatePassword" severity="secondary">{{
      $t('global.buttons.save')
    }}</BaseButton>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { t } = useI18n()
const auth = useAuthStore()

const props = defineProps<{
  isCandidate: boolean
}>()

const candidateStore = useCandidateStore()
const recruiterStore = useRecruiterStore()
const isResettingPassword = ref<boolean>(false)
const forgetPassword = ref<boolean>(false)
const emit = defineEmits(['toggleEdit'])
const fields = computed(() => [
  t('candidate.settings.oldP'),
  t('candidate.settings.newP'),
  t('candidate.settings.confirmP'),
])

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      'Old Password': yup.string().min(5).max(30).no_spaces().required(),
      'New Password': yup.string().min(5).max(30).no_spaces().required(),
      'Confirm Password': yup.string().min(5).max(30).no_spaces().required().is_password_equal('New Password'),
      // .is_password_equal('New Password', t('candidate.settings.passwordNotMatch')),
    }),
  ),
})

const toggleForgetPassword = () => {
  forgetPassword.value = !forgetPassword.value
}

const updatePassword = handleSubmit(async values => {
  try {
    isResettingPassword.value = true
    await auth.resetPassword({
      previousPassword: values['Old Password'],
      newPassword: values['New Password'],
    })
    if (props.isCandidate) {
      await candidateStore.getInfo()
    } else {
      await recruiterStore.getInfo()
    }
    emit('toggleEdit', 'passwordEdit')
    isResettingPassword.value = false
  } catch (e) {
    isResettingPassword.value = false
    console.error('reset password error', e)
  }
})
</script>
