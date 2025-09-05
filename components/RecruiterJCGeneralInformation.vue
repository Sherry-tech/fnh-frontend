<template>
  <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
    <div class="md:col-span-2">
      <div class="mb-8">
        <BaseInput
          label="Enter jobcode title"
          required
          v-model="jobcodeGeneralInfo.jobcodeTitle"
          name="jobcodeTitle"
          type="text"
          placeholder="Enter jobcode title"
        />
      </div>

      <div class="flex flex-col gap-4">
        <BaseInput
          name="onboardingTitle"
          v-model="jobcodeGeneralInfo.onboardingTitle"
          label="Onboarding Text"
          type="text"
          placeholder="Enter Onboarding Headline"
        />
        <BaseTextarea
          name="onboardingText"
          v-model="jobcodeGeneralInfo.description"
          placeholder="Enter Onboarding Text"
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
  setFieldValue('jobcodeTitle', jobcodeGeneralInfo.value.jobcodeTitle)
})
</script>
