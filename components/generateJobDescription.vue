<template>
  <section class="w-full">
    <header class="mb-8">
      <h2 class="text-3xl font-bold text-surface-900">Review the job description</h2>
      <p class="mt-2 text-lg text-surface-500">
        We've drafted a description from your inputs — edit it freely before generating questions
      </p>
    </header>

    <!-- Context summary -->
    <div class="mb-6 rounded-2xl border border-secondary-100 bg-secondary-50/50 p-5">
      <div class="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
        <div>
          <p class="font-semibold text-secondary-700">Job Title</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.jobTitle || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Position</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.position || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Employment Type</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.employmentType || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Location</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.location || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Graduation</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.graduation || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Field of Activity</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.fieldOfActivity || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Career Stage</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.careerStage || '-' }}</p>
        </div>
        <div>
          <p class="font-semibold text-secondary-700">Industry</p>
          <p class="mt-1 text-surface-800">{{ genAIStore.industry || '-' }}</p>
        </div>
      </div>
    </div>

    <!-- Description editor -->
    <div class="w-full">
      <div class="mb-3 flex items-center gap-2">
        <p class="text-xl font-semibold text-surface-800">Job Description Summary</p>
        <span class="text-xl font-semibold text-red-500">*</span>
      </div>
      <div class="relative">
        <BaseTextarea
          v-model="description"
          name="jobDescriptionSummary"
          :rows="10"
          :maxlength="maxChars"
          placeholder="Your AI-generated job description will appear here..."
          class="w-full"
          :disabled="isLoadingJobDescription"
        />
        <div
          v-if="isLoadingJobDescription"
          class="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-white/70"
        >
          <div class="flex items-center gap-3 text-secondary-700">
            <i class="pi pi-spin pi-spinner-dotted text-2xl" />
            <span class="font-semibold">Generating description with AI...</span>
          </div>
        </div>
      </div>
      <div class="mt-2 flex flex-col gap-1 text-sm text-surface-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:text-base">
        <p>Refine the description for sharper, more relevant questions</p>
        <p class="shrink-0 whitespace-nowrap">{{ description.length }} / {{ maxChars }} characters</p>
      </div>
    </div>

    <div class="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <BaseButton class="border-gray-300 bg-white font-semibold text-gray-600" @click="$emit('prev')">
        <BaseIcon class="ph-caret-left" />
        Back
      </BaseButton>
      <BaseButton
        class="whitespace-nowrap font-semibold"
        severity="secondary"
        :disabled="!description.trim() || isLoadingJobQuestions || isLoadingJobDescription || isSaving"
        @click="genQues"
      >
        <BaseIcon class="prime text-lg prime-bolt" />
        Generate questions
        <i v-if="isLoadingJobQuestions || isSaving" class="pi pi-spin pi-spinner-dotted text-lg" />
      </BaseButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { Product } from '~/ts/types/jobManagement.types'

const props = defineProps<{
  jobData?: Product | null
}>()

const emit = defineEmits<{
  prev: []
  next: []
  saved: []
}>()

const genAIStore = useGenAIStore()
const { jobDescription, isLoadingJobDescription, isLoadingJobQuestions } = storeToRefs(genAIStore)
const { isSaving, saveJobcode } = useAIJobcodeSave(() => props.jobData)
const maxChars = 2000

const { values, setFieldValue } = useForm({
  initialValues: {
    jobDescriptionSummary: jobDescription.value ?? '',
  },
  validationSchema: toTypedSchema(
    yup.object({
      jobDescriptionSummary: yup
        .string()
        .required('Job description summary is required')
        .max(maxChars, `Maximum ${maxChars} characters`),
    }),
  ),
})

const description = computed({
  get: () => values.jobDescriptionSummary ?? '',
  set: (val: string) => {
    setFieldValue('jobDescriptionSummary', (val ?? '').slice(0, maxChars))
  },
})

watch(jobDescription, val => {
  if (val && val !== values.jobDescriptionSummary) {
    setFieldValue('jobDescriptionSummary', val.slice(0, maxChars))
  }
})

const autoGenerate = async () => {
  if (jobDescription.value?.trim()) {
    setFieldValue('jobDescriptionSummary', jobDescription.value.slice(0, maxChars))
    return
  }
  try {
    await genAIStore.getJobDescription()
  } catch (e) {
    console.error(e)
  }
}

onMounted(autoGenerate)

const genQues = async () => {
  try {
    genAIStore.updateJobDescription(description.value)
    await genAIStore.getJobInterviewQuestions(description.value)
    // Persist as soon as the questions exist, so leaving the wizard on step 3 still keeps them.
    // A failed save is not worth blocking on here — step 3's Continue saves again.
    if (await saveJobcode()) emit('saved')
    emit('next')
  } catch (e) {
    console.error(e)
  }
}
</script>
