<template>
  <BaseDialog v-model:visible="visible" class="m-4 w-screen sm:w-[900px]">
    <template #container>
      <!-- Stepper -->

      <BaseStepper :value="step" pt:root="overflow-y-scroll">
        <BaseStepList class="relative flex w-full flex-col items-stretch rounded-t-xl bg-secondary-500">
          <BaseIcon class="prime absolute right-3 top-3 cursor-pointer text-xl prime-times" @click="closeDialog" />
          <div class="mb-8 p-8">
            <h2 class="text-3xl font-bold text-white">AI Interview Question Generator</h2>
            <p class="mt-2 text-xl text-white/90">Create tailored interview questions in 3 simple steps</p>
          </div>
          <div class="mx-10 mb-7 flex">
            <BaseStep :value="1" asChild>
              <div class="relative flex flex-1 flex-col items-center">
                <div class="h-0.5 w-full bg-white/20" />
                <div
                  class="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                  :class="
                    step >= 1 ? 'border-white bg-white text-[#1f6f78]' : 'border-white/40 bg-white/20 text-white/80'
                  "
                >
                  <div class="flex h-8 w-8 items-center justify-center font-semibold">1</div>
                </div>
                <div class="mt-6 font-semibold" :class="step === 1 ? 'text-white' : 'text-white/80'">Job Details</div>
              </div>
            </BaseStep>

            <BaseStep :value="2" asChild>
              <div class="relative flex flex-1 flex-col items-center">
                <div class="h-0.5 w-full bg-white/20" />
                <div
                  class="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                  :class="
                    step >= 2 ? 'border-white bg-white text-[#1f6f78]' : 'border-white/40 bg-white/20 text-white/80'
                  "
                >
                  <div class="flex h-8 w-8 items-center justify-center text-xl font-semibold">2</div>
                </div>
                <div class="mt-6 font-semibold" :class="step === 2 ? 'text-white' : 'text-white/80'">
                  Job Description
                </div>
              </div>
            </BaseStep>

            <BaseStep :value="3" asChild>
              <div class="relative flex flex-1 flex-col items-center">
                <div class="h-0.5 w-full bg-white/20" />
                <div
                  class="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                  :class="
                    step >= 3 ? 'border-white bg-white text-[#1f6f78]' : 'border-white/40 bg-white/20 text-white/80'
                  "
                >
                  <div class="flex h-8 w-8 items-center justify-center text-xl font-semibold">3</div>
                </div>
                <div class="mt-6 font-semibold" :class="step === 3 ? 'text-white' : 'text-white/80'">Questions</div>
              </div>
            </BaseStep>
          </div>
        </BaseStepList>
        <BaseStepPanels>
          <div class="p-6">
            <BaseStepPanel :value="1">
              <div v-if="step === 1">
                <h3 class="text-3xl font-semibold text-surface-900">Tell us about the role</h3>
                <p class="mt-3 text-xl text-surface-500">
                  Provide the key details so we can craft a tailored job description
                </p>

                <div class="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <BaseInput
                    name="jobTitle"
                    type="text"
                    label="Job Title"
                    placeholder="e.g. Software Engineer, Marketing Manager"
                    required
                  />
                  <BaseSelect
                    name="experience"
                    :options="experienceOptions"
                    option-label="label"
                    option-value="value"
                    label="Experience"
                    placeholder="Select experience level"
                    required
                  />
                  <BaseInput
                    name="qualification"
                    type="text"
                    label="Qualification"
                    placeholder="e.g. Bachelor's in Computer Science"
                    required
                  />
                  <BaseSelect
                    name="employmentType"
                    :options="employmentTypes"
                    option-label="label"
                    option-value="value"
                    label="Employment Type"
                    placeholder="Select employment type"
                    required
                  />
                  <div class="md:col-span-2">
                    <BaseInput
                      name="skills"
                      type="text"
                      label="Skills"
                      placeholder="e.g. JavaScript, Vue.js, TypeScript (comma separated)"
                      required
                    />
                  </div>
                </div>

                <div class="pt-6">
                  <div class="flex justify-end">
                    <BaseButton
                      severity="secondary"
                      :disabled="!isStepOneValid"
                      :loading="isLoadingJobDescription"
                      @click="saveDetails"
                    >
                      Next step
                      <BaseIcon class="ml-2 inline-block text-lg ph-caret-right" />
                    </BaseButton>
                  </div>
                </div>
              </div>
            </BaseStepPanel>

            <BaseStepPanel :value="2">
              <div v-if="step === 2">
                <GenerateJobDescription @prev="previousStep" @next="nextStep" />
              </div>
            </BaseStepPanel>

            <BaseStepPanel :value="3">
              <div v-if="step === 3">
                <GeneratedQuestions @prev="previousStep" @navigate="emit('navigate')" />
              </div>
            </BaseStepPanel>
          </div>
        </BaseStepPanels>
      </BaseStepper>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { SelectValue } from '~/ts/types/general.types'

const genAIStore = useGenAIStore()
const { jobTitle, experience, qualification, employmentType, skills, isLoadingJobDescription } = storeToRefs(genAIStore)
const visible = ref(false)
const step = ref<number>(1)

const { employmentTypes } = useEmploymentTypes()

const experienceOptions: SelectValue[] = [
  { label: 'Entry level (0-1 years)', value: 'Entry level (0-1 years)' },
  { label: 'Junior (1-3 years)', value: 'Junior (1-3 years)' },
  { label: 'Mid level (3-5 years)', value: 'Mid level (3-5 years)' },
  { label: 'Senior (5-10 years)', value: 'Senior (5-10 years)' },
  { label: 'Lead / Expert (10+ years)', value: 'Lead / Expert (10+ years)' },
]

const { values, setFieldValue, validate } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      jobTitle: yup.string().trim().required('Job title is required'),
      experience: yup.string().trim().required('Experience is required'),
      qualification: yup.string().trim().required('Qualification is required'),
      employmentType: yup.string().trim().required('Employment type is required'),
      skills: yup.string().trim().required('Skills are required'),
    }),
  ),
  initialValues: {
    jobTitle: jobTitle.value || '',
    experience: experience.value || '',
    qualification: qualification.value || '',
    employmentType: employmentType.value || '',
    skills: skills.value.join(', '),
  },
})

const emit = defineEmits<{
  navigate: []
}>()

const isStepOneValid = computed(
  () =>
    !!values.jobTitle?.trim() &&
    !!values.experience?.trim() &&
    !!values.qualification?.trim() &&
    !!values.employmentType?.trim() &&
    !!values.skills?.trim(),
)

const parseSkills = (raw: string) =>
  (raw ?? '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

const hydrateForm = () => {
  setFieldValue('jobTitle', jobTitle.value || '')
  setFieldValue('experience', experience.value || '')
  setFieldValue('qualification', qualification.value || '')
  setFieldValue('employmentType', employmentType.value || '')
  setFieldValue('skills', skills.value.join(', '))
}

watch(step, newStep => {
  if (newStep === 1) {
    hydrateForm()
    genAIStore.updateJobDescription('')
  }
})

const saveDetails = async () => {
  const result = await validate()
  if (!result.valid) return

  genAIStore.updateJobDetails({
    jobTitle: values.jobTitle!.trim(),
    experience: values.experience!.trim(),
    qualification: values.qualification!.trim(),
    employmentType: values.employmentType!.trim(),
    skills: parseSkills(values.skills!),
  })
  nextStep()
}

const nextStep = async () => {
  if (step.value < 3) step.value += 1
}

const previousStep = () => {
  if (step.value > 1) step.value -= 1
}

const show = () => {
  visible.value = true
  step.value = 1
  hydrateForm()
}

const close = () => {
  visible.value = false
}

const closeDialog = () => {
  genAIStore.resetStore()
  close()
}

defineExpose({
  show,
  close,
})
</script>
