<template>
  <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
    <div class="md:col-span-2">
      <div class="mb-8">
        <BaseInput
          :label="$t('jobManagement.JC.enterJobcodeTitle')"
          required
          v-model="jobcodeGeneralInfo.jobcodeTitle"
          :defaultValue="jobTitle || jobcodeGeneralInfo.jobcodeTitle"
          name="jobcodeTitle"
          type="text"
          :placeholder="$t('jobManagement.JC.enterJobcodeTitle')"
        />
      </div>

      <div class="flex flex-col gap-4">
        <BaseInput
          name="onboardingTitle"
          v-model="jobcodeGeneralInfo.onboardingTitle"
          :label="$t('jobManagement.JC.onboardingText')"
          type="text"
          :placeholder="$t('jobManagement.JC.onboardingHeadline')"
        />
        <BaseTextarea
          name="onboardingText"
          v-model="jobcodeGeneralInfo.description"
          :placeholder="$t('jobManagement.JC.enterOnboardingText')"
          rows="6"
        />
      </div>
    </div>

    <div class="self-end md:col-span-1">
      <RecruiterJCVideoUpload
        :company-id="companyId"
        :booking-id="bookingId"
        :url="jobcodeDetail?.onBoardingVideoLink"
        onboarding
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { Jobcode } from '~/ts/types/jobcode.types'

const props = defineProps<{
  jobcodeDetail: Jobcode | undefined
  JCTitle: string
  JCDescription: string
  JCDesTitle: string
}>()
const emit = defineEmits(['validateInfo'])
const route = useRoute()
const { jobcodeGeneralInfo } = storeToRefs(useJobcodeStore())
const { jobTitle } = storeToRefs(useGenAIStore())
const companyId = computed(() => String(route.query.companyId || ''))
const bookingId = computed(() => String(route.query.bookingId || ''))
const { validate, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      jobcodeTitle: yup.string().trim().required('Job title is required'),
    }),
  ),
})

onMounted(() => {
  emit('validateInfo', validate)

  if (jobTitle.value) {
    setFieldValue('jobcodeTitle', jobTitle.value)
    jobcodeGeneralInfo.value.jobcodeTitle = jobTitle.value
  } else setFieldValue('jobcodeTitle', jobcodeGeneralInfo.value.jobcodeTitle)
})
</script>
