<template>
  <div v-auto-animate>
    <VideoInterviewForgotPassword v-if="forgotPassword" @back-to-login="toggleForgotPassword(false)" />
    <form v-else @submit.prevent="login">
      <h1 class="mb-6 text-3xl font-medium text-secondary-500">{{ $t('videoInterview.desktop.account.login') }}</h1>
      <div class="flex flex-row flex-wrap gap-4">
        <BaseInput
          name="email"
          type="email"
          :label="$t('signup.emailInputLabel')"
          :placeholder="$t('signup.emailInputPlaceholder')"
          required
          :disabled="interviewTrackingData?.candidateEmail"
        />
        <BaseInput
          name="password"
          type="password"
          :label="$t('signup.passwordInputLabel')"
          :placeholder="$t('signup.passwordInputPlaceholder')"
          required
        />

        <div class="mt-4 w-full">
          <NuxtLink
            class="mb-2 block w-full cursor-pointer text-right text-sm underline"
            @click="toggleForgotPassword(true)"
            >{{ $t('signup.forgotPasswordButton') }}</NuxtLink
          >
          <BaseButton size="small" class="block w-full text-base" type="submit">{{
            $t('signup.loginButton')
          }}</BaseButton>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const auth = useAuthStore()
const { isRecruiter } = storeToRefs(useAuthStore())
const { interviewTrackingData, jobcodeData } = storeToRefs(useJobcodeStore())
const router = useRouter()
// const route = useRoute()
const { showWarning } = useMetruToast()
const { t } = useI18n()
const [forgotPassword, toggleForgotPassword] = useToggle()

const { handleSubmit, setValues } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().required().lowercase(),
      password: yup.string().no_spaces().min(5).max(30).required(),
    }),
  ),
})

if (interviewTrackingData.value)
  setValues({
    email: interviewTrackingData.value.candidateEmail,
  })

const login = handleSubmit(async values => {
  try {
    await auth.login({
      username: values.email,
      password: values.password,
      skipValidation: true,
    })
    if (isRecruiter.value) {
      showWarning({ message: t('videoInterview.desktop.account.recruiterNotAllowed') })
      return
    } else {
      jobcodeData.value?.uploadIL ? router.replace({ name: 'video-interview-id-upload' }) : router.replace({name: 'video-interview-id-completed'})
    }

  } catch (e) {
    console.error(e)
  }
})
</script>
