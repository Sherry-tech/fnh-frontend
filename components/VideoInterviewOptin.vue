<template>
  <BaseDialog
    v-model:visible="showOptin"
    :header="$t('videoInterview.desktop.optin.title')"
    class="w-full md:w-1/3"
    @after-hide="toggleOptin(false)"
  >
    <div>
      <BaseInput
        :label="$t('videoInterview.desktop.optin.emailLabel')"
        name="email"
        required
        type="email"
        :disabled="isLoggedIn"
      />
      <small v-if="isLoggedIn" class="text-sm text-secondary-500">{{
        $t('videoInterview.desktop.optin.loggedIn')
      }}</small>

      <BaseCheckbox name="consent" :message="consentMessage" class="mt-4" />
    </div>

    <div class="mt-4 flex items-center justify-center gap-6">
      <BaseButton :label="$t('global.buttons.close')" @click="toggleOptin(false)" />
      <BaseButton severity="secondary" :label="$t('global.general.submit')" @click="submitOptin" />
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { userEmail, isLoggedIn } = storeToRefs(useAuthStore())
const { jobcodeData } = storeToRefs(useJobcodeStore())
const { saveOptin } = useJobcodeStore()

const [showOptin, toggleOptin] = useToggle()
const { t } = useI18n()

const consentMessage = computed(() => {
  const company = jobcodeData.value?.company?.[0]
  const privacyUrl =
    company?.corporateIdentityStyle && company?.companyPrivacy
      ? company.companyPrivacy
      : 'https://find-hire.com/privacy-policy'
  return t('videoInterview.desktop.optin.consent', { url: privacyUrl })
})

onMounted(() => {
  setValues({
    email: userEmail.value ? userEmail.value : '',
  })
})

const { handleSubmit, setValues } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().required().lowercase(),
      consent: yup.boolean().oneOf([true]).default(false),
    }),
  ),
})

const submitOptin = handleSubmit(async values => {
  if (!jobcodeData.value) return
  try {
    toggleOptin()
    await saveOptin({
      email: values.email,
      bookingId: jobcodeData.value?.Booking[0].bookingId,
    })
  } catch (e) {
    console.error(e)
  }
})

defineExpose({
  toggleOptin,
})
</script>
