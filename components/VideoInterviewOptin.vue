<template>
  <BaseDialog
    v-model:visible="showOptin"
    :header="$t('Enter Your Email')"
    class="w-full md:w-1/3"
    @after-hide="toggleOptin(false)"
  >
    <div>
      <BaseInput :label="$t('E-mail')" name="email" required type="email" :disabled="isLoggedIn" />
      <small v-if="isLoggedIn" class="text-sm text-secondary-500">{{
        $t('You are logged in already, Log out of Find & Hire in order to use another email')
      }}</small>

      <BaseCheckbox name="consent" :message="consentMessage" class="mt-4" />
    </div>

    <div class="mt-4 flex items-center justify-center gap-6">
      <BaseButton :label="$t('Close')" @click="toggleOptin(false)" />
      <BaseButton severity="secondary" :label="$t('Submit')" @click="submitOptin" />
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const { userEmail, isLoggedIn } = storeToRefs(useAuthStore())
const { jobcodeData } = storeToRefs(useJobcodeStore())
const { saveOptin } = useJobcodeStore()

const [showOptin, toggleOptin] = useToggle()

const consentMessage = computed(() => {
  const company = jobcodeData.value?.company?.[0]
  const privacyUrl =
    company?.corporateIdentityStyle && company?.companyPrivacy
      ? company.companyPrivacy
      : 'https://find-hire.com/privacy-policy'
  return `I agree to the <a href='${privacyUrl}' target='_blank'>Privacy</a> Terms`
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
