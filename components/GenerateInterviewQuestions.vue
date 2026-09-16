<template>
  <BaseDialog v-model:visible="visible" class="w-full sm:w-[900px]">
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
          <div class="p-4 sm:p-6">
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
                    name="position"
                    :options="positionOptions"
                    option-label="label"
                    option-value="value"
                    label="Position"
                    placeholder="Select position level"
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
                  <BaseSelect
                    name="location"
                    :options="countriesList"
                    option-label="label"
                    option-value="value"
                    label="Location"
                    placeholder="Select location"
                    filter
                    required
                  />
                  <BaseSelect
                    name="graduation"
                    :options="graduationTypes"
                    option-label="label"
                    option-value="value"
                    label="Graduation"
                    placeholder="Select graduation"
                    filter
                    required
                  />
                  <BaseSelect
                    name="fieldOfActivity"
                    :options="fieldsOfActivity"
                    option-label="label"
                    option-value="value"
                    label="Field of Activity"
                    placeholder="Select field of activity"
                    filter
                    required
                  />
                  <BaseSelect
                    name="careerStage"
                    :options="careerStages"
                    option-label="label"
                    option-value="value"
                    label="Career Stage"
                    placeholder="Select career stage"
                    required
                  />
                  <BaseSelect
                    name="industry"
                    :options="industryList"
                    option-label="label"
                    option-value="value"
                    label="Industry"
                    placeholder="Select industry"
                    filter
                    required
                  />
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
                <GenerateJobDescription
                  :job-data="jobData"
                  @prev="previousStep"
                  @next="nextStep"
                  @saved="hasSaved = true"
                />
              </div>
            </BaseStepPanel>

            <BaseStepPanel :value="3">
              <div v-if="step === 3">
                <GeneratedQuestions
                  :job-data="jobData"
                  @prev="previousStep"
                  @saved="hasSaved = true"
                  @navigate="emit('navigate')"
                />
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
import type { Product } from '~/ts/types/jobManagement.types'

const genAIStore = useGenAIStore()
const {
  jobTitle,
  position,
  employmentType,
  location,
  graduation,
  fieldOfActivity,
  careerStage,
  industry,
  isLoadingJobDescription,
} = storeToRefs(genAIStore)
const visible = ref(false)
const step = ref<number>(1)
const jobData = ref<Product | null>(null)
const hasSaved = ref(false)

const { employmentTypes } = useEmploymentTypes()
const { countriesList } = useCountriesList()
const { graduationTypes } = useGraduationTypes()
const { fieldsOfActivity } = useFieldsOfActivity()
const { careerStages } = useCareerStage()
const { industryList } = useIndustryList()
const { positionLevels: positionOptions } = usePositionLevels()

const { values, setFieldValue, validate } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      jobTitle: yup.string().trim().required('Job title is required'),
      position: yup.string().trim().required('Position is required'),
      employmentType: yup.string().trim().required('Employment type is required'),
      location: yup.string().trim().required('Location is required'),
      graduation: yup.string().trim().required('Graduation is required'),
      fieldOfActivity: yup.string().trim().required('Field of activity is required'),
      careerStage: yup.string().trim().required('Career stage is required'),
      industry: yup.string().trim().required('Industry is required'),
    }),
  ),
  initialValues: {
    jobTitle: jobTitle.value || '',
    position: position.value || '',
    employmentType: employmentType.value || '',
    location: location.value || '',
    graduation: graduation.value || '',
    fieldOfActivity: fieldOfActivity.value || '',
    careerStage: careerStage.value || '',
    industry: industry.value || '',
  },
})

const emit = defineEmits<{
  navigate: []
  saved: []
}>()

// The wizard now creates the jobcode itself, so the job list behind it is stale once it closes —
// covers every close path (the X, backdrop, escape), not just `closeDialog`.
watch(visible, isVisible => {
  if (isVisible || !hasSaved.value) return
  hasSaved.value = false
  emit('saved')
})

const isStepOneValid = computed(
  () =>
    !!values.jobTitle?.trim() &&
    !!values.position?.trim() &&
    !!values.employmentType?.trim() &&
    !!values.location?.trim() &&
    !!values.graduation?.trim() &&
    !!values.fieldOfActivity?.trim() &&
    !!values.careerStage?.trim() &&
    !!values.industry?.trim(),
)

const hydrateForm = () => {
  setFieldValue('jobTitle', jobTitle.value || '')
  setFieldValue('position', position.value || '')
  setFieldValue('employmentType', employmentType.value || '')
  setFieldValue('location', location.value || '')
  setFieldValue('graduation', graduation.value || '')
  setFieldValue('fieldOfActivity', fieldOfActivity.value || '')
  setFieldValue('careerStage', careerStage.value || '')
  setFieldValue('industry', industry.value || '')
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
    bookingId: jobData.value?.bookingId ? String(jobData.value.bookingId) : '',
    jobTitle: values.jobTitle!.trim(),
    position: values.position!.trim(),
    employmentType: values.employmentType!.trim(),
    location: values.location!.trim(),
    graduation: values.graduation!.trim(),
    fieldOfActivity: values.fieldOfActivity!.trim(),
    careerStage: values.careerStage!.trim(),
    industry: values.industry!.trim(),
  })
  nextStep()
}

const nextStep = async () => {
  if (step.value < 3) step.value += 1
}

const previousStep = () => {
  if (step.value > 1) step.value -= 1
}

const show = (data?: Product | null) => {
  jobData.value = data ?? null
  hasSaved.value = false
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
