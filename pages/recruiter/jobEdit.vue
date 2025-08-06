<template>
  <BaseStepper value="1">
    <BaseSection title="Job advertisement">
      <template #icons>
        <BaseStepList>
          <BaseStep value="1"></BaseStep>
          <BaseStep value="2"></BaseStep>
          <BaseStep value="3"></BaseStep>
        </BaseStepList>
      </template>
    </BaseSection>

    <BaseStepPanels pt:root="bg-transparent p-0 mt-4">
      <BaseStepPanel pt:root="bg-transparent" value="1">
        <RecruiterJobAdInfo />
      </BaseStepPanel>
      <BaseStepPanel value="2">
        <RecruiterJobAdContactPersons />
      </BaseStepPanel>
      <BaseStepPanel value="3">
        <RecruiterJobVideo />
      </BaseStepPanel>
    </BaseStepPanels>
    <div class="mt-8 flex justify-between">
      <div class="flex gap-4">
        <BaseButton v-if="step !== 'Step 1'" @click="previousStep">Previous</BaseButton>
        <BaseButton>Save</BaseButton>
      </div>
      <BaseButton @click="nextStep">Continue</BaseButton>
    </div>
  </BaseStepper>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import type { JobAdDetail } from '~/ts/types/job.types'
import { useJobStore } from '~/stores/jobStore'
import BaseSection from '~/components/base/Section.vue'
import Stepper from '~/components/base/Stepper.vue'
import StepPanels from '~/components/base/StepPanels.vue'
import StepPanel from '~/components/base/StepPanel.vue'
import RecruiterJobAdInfo from '~/components/RecruiterJobAdInfo.vue'
import RecruiterJobAdContactPersons from '~/components/RecruiterJobAdContactPersons.vue'
import RecruiterJobVideo from '~/components/RecruiterJobVideo.vue'
import BaseButton from '~/components/base/Button.vue'

const { getJobAdById } = useJobStore()
const route = useRoute()
const bookingId = computed(() => route.query.bookingId as string)
const companyId = computed(() => route.query.companyId as string)

const jobAdDetail = ref<JobAdDetail['JobAd'][0] | undefined>(undefined)
const company = ref<JobAdDetail['JobAd'][0]['companyProfile'][0] | undefined>(undefined)

const step = ref('Step 1')

const items = [
  {
    label: 'details',
    to: 'Step 1',
  },
  {
    label: 'questions',
    to: 'Step 2',
  },
  {
    label: 'media',
    to: 'Step 3',
  },
]

const nextStep = () => {
  const currentStep = parseInt(step.value.split(' ')[1])
  if (currentStep < 3) {
    step.value = `Step ${currentStep + 1}`
  }
}

const previousStep = () => {
  const currentStep = parseInt(step.value.split(' ')[1])
  if (currentStep > 1) {
    step.value = `Step ${currentStep - 1}`
  }
}

onMounted(async () => {
  try {
    const res = await getJobAdById({
      bookingId: bookingId.value,
      companyId: companyId.value,
    })
    jobAdDetail.value = res?.JobAd[0]
    company.value = jobAdDetail.value?.companyProfile[0]
  } catch (e) {
    console.log('e: ', e)
  }
})
</script>
