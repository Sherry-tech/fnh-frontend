<template>
  <BaseDialog v-model:visible="showRequestAttemptDialog" :header="$t('videoInterview.desktop.requestAttempt.title')" class="w-full md:w-1/3" @after-hide="toggleRequestAttemptDialog(false)">
    <form class="grid gap-4" @submit.prevent="handleRequestAttempt">
      <BaseInput
        name="firstName"
        type="text"
        :label="$t('signup.firstNameLabel')"
        :placeholder="$t('signup.firstNamePlaceholder')"
        required
      />
      <BaseInput
        name="lastName"
        type="text"
        :label="$t('signup.lastNameLabel')"
        :placeholder="$t('signup.lastNamePlaceholder')"
        required
      />
      <BaseInput
        name="email"
        type="email"
        :label="$t('signup.emailInputLabel')"
        :placeholder="$t('signup.emailInputPlaceholder')"
        :disabled="isLoggedIn || interviewTrackingData.candidateEmail"
        required
      />
      <BaseTextarea name="message" :label="$t('videoInterview.desktop.requestAttempt.message')" :placeholder="$t('videoInterview.desktop.requestAttempt.messagePlaceholder')" required />

      <BaseCheckbox name="consent" :message="consentMessage" class="mt-4" />

      <!-- <div :class="`agreement ${!checkBox && isCheckBoxTouched ? 'text-red' : ''}`">
        <el-checkbox class="mr-1" v-model="checkBox" @change="touchCheckBox" />
        <p
          v-html="
            $t(checkBoxText, {
              companyTermsCondition: companyInfo.companyTermsCondition || '/terms-and-conditions',
              companyPrivacy: companyInfo.companyPrivacy || '/privacy-policy',
            })
          "
        ></p>
      </div> -->

      <div class="mt-4 flex items-center justify-center gap-6">
        <BaseButton :label="$t('global.buttons.cancel')" @click="toggleRequestAttemptDialog(false)" />
        <BaseButton severity="secondary" type="submit" :label="$t('videoInterview.desktop.requestAttempt.submit')" />
      </div>
    </form>
  </BaseDialog>
</template>

<script setup lang="ts">
import * as yup from 'yup'

const { userEmail, isLoggedIn } = storeToRefs(useAuthStore())
const { candidateInfo } = storeToRefs(useCandidateStore())
const { jobcodeData, showRequestAttemptDialog, interviewTrackingData } = storeToRefs(useJobcodeStore())
const { requestAttempt, toggleRequestAttemptDialog } = useJobcodeStore()
const { t } = useI18n()

const consentMessage = computed(() => {
  const company = jobcodeData.value?.company?.[0]
  const isCI = company?.corporateIdentityStyle
  const termsUrl = isCI && company?.companyTermsCondition ? company.companyTermsCondition : 'https://find-hire.com/terms-and-conditions'
  const privacyUrl = isCI && company?.companyPrivacy ? company.companyPrivacy : 'https://find-hire.com/privacy-policy'
  return t('videoInterview.desktop.requestAttempt.consent', { terms: termsUrl, privacy: privacyUrl })
})

// onMounted(() => {
//   setValues({
//     email: userEmail.value || interviewTrackingData.value.candidateEmail || ''
//   })
//   if(candidateInfo.value) {
//     setValues({
//       firstName: candidateInfo.value.firstName,
//       lastName: candidateInfo.value.lastName
//     })
//   }
// })

const { handleSubmit, setValues } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      firstName: yup.string().min(2).max(30).alpha_spaces().required(),
      lastName: yup.string().min(2).max(30).alpha_spaces().required(),
      email: yup.string().max(50).email().required().lowercase(),
      message: yup.string().required(),
      consent: yup.boolean().oneOf([true]).default(false)
    }),
  ),
})

watchEffect(() => {
  setValues({
    email: userEmail.value || interviewTrackingData.value.candidateEmail || ''
  })
  if(candidateInfo.value) {
    setValues({
      firstName: candidateInfo.value.firstName,
      lastName: candidateInfo.value.lastName
    })
  }
})

const handleRequestAttempt = handleSubmit(async values => {
  if(!jobcodeData.value) return
  try {
    await requestAttempt({
      attemptRequest: true,
      firstName: values.firstName,
      lastName: values.lastName,
      candidateEmail: values.email,
      requestMessage: values.message,
      bookingId: jobcodeData.value.Booking[0].bookingId,
      companyId: jobcodeData.value.companyId.$oid,
    })

    toggleRequestAttemptDialog(false)
  } catch (e) {
    console.error(e)
  }
})

onUnmounted(() => {
  toggleRequestAttemptDialog(false)
})

</script>
