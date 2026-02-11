<template>
  <section class="w-full">
    <header class="mb-8">
      <h2 class="text-3xl font-bold text-surface-900">Provide the job description</h2>
      <p class="mt-2 text-lg text-surface-500">Write your own or let AI generate one from the job title</p>
    </header>

    <!-- Tabs -->
    <div class="mb-7 grid grid-cols-2 gap-6">
      <BaseButton
        class="w-full"
        :class="
          selectedTab === 'manual'
            ? 'border-secondary-600 bg-secondary-600 text-white'
            : 'border-surface-200 bg-white text-surface-600'
        "
        @click="selectedTab = 'manual'"
      >
        <span class="flex items-center gap-3 font-semibold">
          <BaseIcon class="prime-pencil" />
          Write Manually
        </span>
      </BaseButton>

      <BaseButton
        class="w-full"
        :class="
          selectedTab === 'ai'
            ? 'border-secondary-600 bg-secondary-600 text-white'
            : 'border-surface-200 bg-white text-surface-600'
        "
        @click="selectedTab = 'ai'"
      >
        <span class="flex items-center gap-3 font-semibold">
          <BaseIcon class="prime prime-bolt" />
          Generate with AI
        </span>
      </BaseButton>
    </div>

    <!-- Manual Tab -->
    <div v-if="selectedTab === 'manual'" class="w-full">
      <div class="mb-3 flex items-center gap-2">
        <p class="text-xl font-semibold text-surface-800">Job Description Summary</p>
        <span class="text-xl font-semibold text-red-500">*</span>
      </div>
      <BaseTextarea
        name="jobDescriptionSummary"
        v-model="description"
        :rows="6"
        :maxlength="maxChars"
        placeholder="Example: We're looking for a Senior Software Engineer..."
        class="w-full"
      />
      <div class="mt-2 flex items-center justify-between text-surface-500">
        <p>More detailed descriptions generate better questions</p>
        <p>{{ description.length }} / {{ maxChars }} characters</p>
      </div>
    </div>

    <!-- AI Tab -->
    <div v-else class="w-full">
      <div class="rounded-2xl border-2 border-[#a7dbe4] bg-[#e7f6f8] p-8">
        <div class="flex items-start gap-4">
          <div
            class="mt-1 grid h-10 w-10 place-items-center rounded-full border-2 border-secondary-600 text-secondary-700"
          >
            <BaseIcon class="prime text-xl prime-info" />
          </div>
          <div class="flex-1">
            <p class="text-2xl font-bold text-surface-900">AI Job Description Generator</p>
            <p class="mt-1 text-surface-600">
              We'll create a comprehensive job description based on:<span class="font-bold">
                {{ genAIStore.jobTitle }}
              </span>
            </p>

            <div class="mt-6">
              <BaseButton
                class="font-semibold"
                severity="secondary"
                @click="genDes"
                :loading="isLoadingJobDescription"
                :disabled="jobDescription.length > 0 || isLoadingJobDescription"
              >
                <BaseIcon class="prime text-lg prime-bolt" />
                Generate
                <i v-if="isLoadingJobDescription" class="pi pi-spin pi-spinner-dotted text-lg" />
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
      <BaseTextarea
        v-if="jobDescription"
        name="jobDescriptionSummary"
        v-model="jobDescription"
        :default-value="jobDescription"
        :rows="8"
        :maxlength="maxChars"
        placeholder="Example: We're looking for a Senior Software Engineer..."
        class="mt-4 w-full"
      />
    </div>

    <div class="mt-5 flex items-center justify-between">
      <BaseButton class="border-gray-300 bg-white font-semibold text-gray-600" @click="$emit('prev')">
        <BaseIcon class="ph-caret-left" />
        Back
      </BaseButton>
      <BaseButton
        class="font-semibold"
        severity="secondary"
        :disabled="
          (!description.trim() && selectedTab === 'manual') ||
          (!jobDescription && selectedTab === 'ai') ||
          isLoadingJobQuestions
        "
        @click="genQues"
      >
        <BaseIcon class="prime text-lg prime-bolt" />
        Generate questions
        <i v-if="isLoadingJobQuestions" class="pi pi-spin pi-spinner-dotted text-lg" />
      </BaseButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import * as yup from 'yup'

type Tab = 'manual' | 'ai'

const emit = defineEmits<{
  prev: []
  next: []
}>()

const selectedTab = ref<Tab>('manual')
const genAIStore = useGenAIStore()
const { jobDescription, isLoadingJobDescription, isLoadingJobQuestions } = storeToRefs(genAIStore)
const maxChars = 2000

// Form context for the textarea so `BaseTextarea` (vee-validate `useField`) can validate it
const { values, setFieldValue } = useForm({
  initialValues: {
    jobDescriptionSummary: '',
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

// v-model used by <BaseTextarea />
const description = computed({
  get: () => values.jobDescriptionSummary ?? '',
  set: (val: string) => {
    // Extra safety for pasted input: enforce a hard limit in addition to schema validation
    setFieldValue('jobDescriptionSummary', (val ?? '').slice(0, maxChars))
  },
})

const genDes = async () => {
  try {
    await genAIStore.getJobDescription()
  } catch (e) {
    console.error(e)
  }
}

const genQues = async () => {
  try {
    if (selectedTab.value === 'manual') {
      genAIStore.updateJobDescription(description.value)
    }
    await genAIStore.getJobInterviewQuestions(selectedTab.value === 'manual' ? description.value : undefined)
    emit('next')
  } catch (e) {
    console.error(e)
  }
}
</script>
