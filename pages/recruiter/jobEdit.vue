<template>
  <Loading v-if="loading" />
  <BaseStepper v-else :value="step">
    <BaseSection title="Job advertisement" stretched-icons>
      <template #icons>
        <BaseStepList>
          <BaseStep value="1"></BaseStep>
          <BaseStep value="2"></BaseStep>
          <BaseStep value="3"></BaseStep>
          <BaseStep value="4"></BaseStep>
          <BaseStep value="5"></BaseStep>
        </BaseStepList>
      </template>
    </BaseSection>

    <BaseStepPanels pt:root="bg-transparent p-0 mt-4">
      <BaseStepPanel pt:root="bg-transparent" value="1">
        <RecruiterJobAdInfo
          v-if="step === '1'"
          :jobAdDetail="jobAdDetail!"
          :companyDetails="companyDetails!"
          @next="nextStep"
        />
      </BaseStepPanel>
      <BaseStepPanel pt:root="bg-transparent" value="2">
        <RecruiterJobAdContactPersons
          v-if="step === '2'"
          @next="nextStep"
          @previous="previousStep"
          :jobAdDetail="jobAdDetail!"
          :companyDetails="companyDetails!"
        />
      </BaseStepPanel>
      <BaseStepPanel pt:root="bg-transparent" value="3">
        <RecruiterJobVideo
          v-if="step === '3'"
          :companyDetails="companyDetails!"
          :jobAdDetail="jobAdDetail!"
          @next="nextStep"
          @previous="previousStep"
        />
      </BaseStepPanel>
      <BaseStepPanel pt:root="bg-transparent" value="4">
        <RecruiterJobCode v-if="step === '4'" disabled @next="nextStep" @previous="previousStep" />
      </BaseStepPanel>
      <BaseStepPanel pt:root="bg-transparent" value="5">
        <JobAdDetail v-if="step === '5'" :booking-id="bookingId" :company-id="companyId" :navigation="false">
          <template #controls>
            <div class="mt-8 flex justify-between">
              <div class="flex gap-2">
                <BaseButton @click="previousStep">Previous</BaseButton>
              </div>
              <BaseButton @click="publishJA">{{ jobAdDetail?.activ ? 'update' : 'Publish' }}</BaseButton>
            </div>
          </template>
        </JobAdDetail>
      </BaseStepPanel>
    </BaseStepPanels>
  </BaseStepper>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useJobStore } from '~/stores/jobStore'
import BaseSection from '~/components/base/Section.vue'
import RecruiterJobAdInfo from '~/components/RecruiterJobAdInfo.vue'
import RecruiterJobAdContactPersons from '~/components/RecruiterJobAdContactPersons.vue'
import RecruiterJobVideo from '~/components/RecruiterJobVideo.vue'
import BaseButton from '~/components/base/Button.vue'

const { getJobAdById, publish } = useJobStore()
const route = useRoute()
const { showSuccess } = useMetruToast()
const { jobAdDetail, companyDetails } = storeToRefs(useJobStore())
const bookingId = computed(() => route.query.bookingId as string)
const companyId = computed(() => route.query.companyId as string)

const loading = ref<boolean>(true)

const step = ref('1')

const nextStep = () => {
  const currentStep = parseInt(step.value)
  if (currentStep < 5) {
    step.value = `${currentStep + 1}`
  }
}

const previousStep = () => {
  const currentStep = parseInt(step.value)
  if (currentStep > 1) {
    step.value = `${currentStep - 1}`
  }
}

const publishJA = async () => {
  try {
    await publish({
      bookingId: bookingId.value,
      companyId: companyId.value,
      id: jobAdDetail.value?._id.$oid,
    })
    showSuccess({
      message: `${jobAdDetail.value?.activ ? 'Updated' : 'Published'} successfully`,
    })
    navigateTo('/recruiter/jobManagement')
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  try {
    loading.value = true
    await getJobAdById({
      bookingId: bookingId.value,
      companyId: companyId.value,
    })
    loading.value = false
  } catch (e) {
    loading.value = false
    console.log('e: ', e)
  }
})
</script>
