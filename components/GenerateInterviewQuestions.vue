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
                <div class="mt-6 font-semibold" :class="step === 1 ? 'text-white' : 'text-white/80'">Job Title</div>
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
                <h3 class="text-3xl font-semibold text-surface-900">What's the job title?</h3>
                <p class="mt-3 text-xl text-surface-500">Enter the position title you're hiring for</p>

                <div class="mt-8">
                  <!-- <div class="mb-2 text-lg font-semibold text-surface-800">
                    Job Title <span class="text-red-500">*</span>
                  </div>
                  <div class="h-14 w-full rounded-lg border border-surface-200 bg-surface-0" />
                  <p class="mt-2 text-sm text-surface-500">Be specific to get more relevant questions</p> -->
                  <BaseInput
                    name="jobTitle"
                    type="text"
                    label="Job Title"
                    placeholder="e.g. Software Engineer, Marketing Manager"
                    required
                  />
                </div>

                <div class="pt-6">
                  <div class="flex justify-end">
                    <BaseButton severity="secondary" :disabled="!values.jobTitle" @click="saveTitle">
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
const genAIStore = useGenAIStore()
const { jobTitle } = storeToRefs(genAIStore)
const visible = ref(false)
const step = ref<number>(1)
const { values, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      jobTitle: yup.string().required('Job title is required'),
    }),
  ),
})

const emit = defineEmits<{
  navigate: []
}>()

watch(step, newStep => {
  // Clear job description and questions when going back to step 1
  if (newStep === 1) {
    setFieldValue('jobTitle', jobTitle.value || '')
  }
})

const saveTitle = () => {
  genAIStore.updateJobTitle(values.jobTitle!)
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
