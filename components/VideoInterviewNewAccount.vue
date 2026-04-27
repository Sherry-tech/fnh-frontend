<template>
  <form @submit.prevent="register">
    <h1 class="mb-6 text-3xl font-medium text-secondary-500">{{ $t('New Account') }}</h1>
    <div v-auto-animate class="flex flex-row flex-wrap gap-4">
      <BaseInput
        name="firstname"
        :label="$t('signup.firstNameLabel')"
        type="text"
        :placeholder="$t('signup.firstNamePlaceholder')"
        required
      />
      <BaseInput
        name="lastname"
        :label="$t('signup.lastNameLabel')"
        type="text"
        :placeholder="$t('signup.lastNamePlaceholder')"
        required
      />
      <BaseInput
        name="email"
        :label="$t('signup.emailInputLabel')"
        type="email"
        :placeholder="$t('signup.emailInputPlaceholder')"
        required
        :disabled="interviewTrackingData.candidateEmail"
      />
      <BaseInput
        name="password"
        :label="$t('signup.passwordInputLabel')"
        type="password"
        :placeholder="$t('signup.passwordInputPlaceholder')"
        required
      />

      <BaseCheckbox
        name="consent"
        :message="
          $t('signup.consentLabel', {
            companyName: companyInfo?.compName || 'Find & Hire',
            TC: companyInfo
              ? companyInfo?.companyTermsCondition || 'https://find-hire.com/terms-and-conditions'
              : 'https://find-hire.com/terms-and-conditions',
            policy: companyInfo
              ? companyInfo.companyPrivacy || 'https://find-hire.com/privacy-policy'
              : 'https://find-hire.com/privacy-policy',
          })
        "
      />

      <div class="mt-4 w-full">
        <BaseButton size="small" class="block w-full" type="submit">{{ $t('signup.registerButton') }}</BaseButton>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const authStore = useAuthStore()
const { interviewTrackingData, jobcodeData } = storeToRefs(useJobcodeStore())
const router = useRouter()
const { companyInfo } = storeToRefs(authStore)

const { handleSubmit, setValues } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      firstname: yup.string().min(2).max(30).alpha_spaces().required(),
      lastname: yup.string().min(2).max(30).alpha_spaces().required(),
      email: yup.string().max(50).email().required().lowercase(),
      password: yup.string().min(5).max(30).no_spaces().required(),
      consent: yup.boolean().oneOf([true]).default(false),
    }),
  ),
})

if (interviewTrackingData.value)
  setValues({
    email: interviewTrackingData.value.candidateEmail,
  })

const register = handleSubmit(async values => {
  try {
    await authStore.registerCandidate({
      firstName: values.firstname,
      lastName: values.lastname,
      email: values.email,
      password: values.password,
      userType: 'Candidate',
    })
    await authStore.login({
      username: values.email,
      password: values.password,
      skipValidation: true,
    })
    jobcodeData.value?.uploadIL
      ? router.replace({ name: 'video-interview-id-upload' })
      : router.replace({ name: 'video-interview-id-completed' })
  } catch (e) {
    console.error(e)
  }
})
</script>
