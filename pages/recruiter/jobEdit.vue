<template>
  <Loading v-if="loading" />

  <BaseStepper v-else-if="!jobAd && !isConnected" :value="step">
    <BaseSection v-if="step === '1'" :title="JCTitle" stretched-icons> </BaseSection>

    <BaseStepPanels pt:root="bg-transparent p-0 mt-4">
      <BaseStepPanel pt:root="bg-transparent" value="1">
        <RecruiterJobCode v-if="step === '1'" :isConnected="isConnected" @next="nextStep" />
      </BaseStepPanel>
      <BaseStepPanel pt:root="bg-transparent" value="2">
        <RecruiterJCPreview v-if="step === '2'" @previous="previousStep" />
      </BaseStepPanel>
    </BaseStepPanels>
  </BaseStepper>

  <BaseStepper v-else :value="step">
    <BaseSection :title="t('jobManagement.JC.jobAdvertisement')" stretched-icons>
      <template #icons>
        <BaseStepList>
          <BaseStep value="1" @click="handleStepChange('1')"></BaseStep>
          <BaseStep value="2" :disabled="+step < 2" @click="handleStepChange('2')"></BaseStep>
          <BaseStep value="3" :disabled="+step < 3" @click="handleStepChange('3')"></BaseStep>
          <BaseStep value="4" :disabled="+step < 4" @click="handleStepChange('4')"></BaseStep>
          <BaseStep value="5" :disabled="+step < 5" @click="handleStepChange('5')"></BaseStep>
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
        <RecruiterJobCode
          v-if="step === '4'"
          :disabled="!isConnected"
          :isConnected="isConnected"
          @next="nextStep"
          @previous="previousStep"
        />
      </BaseStepPanel>
      <BaseStepPanel pt:root="bg-transparent" value="5">
        <JobAdDetail
          v-if="step === '5'"
          :booking-id="bookingId"
          :company-id="companyId"
          :navigation="false"
          :show-info="false"
        >
          <template #controls>
            <div class="mt-8 flex justify-between">
              <div class="flex gap-2">
                <BaseButton @click="previousStep">{{ t('jobManagement.JC.previous') }}</BaseButton>
              </div>
              <BaseButton @click="publishJA">{{
                jobAdDetail?.activ ? t('jobManagement.JC.update') : t('jobManagement.JC.publish')
              }}</BaseButton>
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
const genAIStore = useGenAIStore()
const { getJobCodeByBookingId } = useJobcodeStore()
const { t } = useI18n()
const route = useRoute('recruiter-jobEdit')
const { showSuccess } = useMetruToast()
const { jobAdDetail, companyDetails } = storeToRefs(useJobStore())
const { jobcodeDataByBookingId, isJCPro, jobCodeQuestions, jobcodeGeneralInfo, jobcodeSettings } =
  storeToRefs(useJobcodeStore())

const bookingId = computed(() => route.query.bookingId as string)
const companyId = computed(() => route.query.companyId as string)
const jobAd = computed(() => route.query.mainProduct === 'Job Advertisement')
const isConnected = computed(() => route.query.isConnected === 'true')
const isPrecire = computed(() => route.query.precire === 'true')

const loading = ref<boolean>(true)
const isJCActive = computed(() => {
  return jobcodeDataByBookingId.value![0]?.activ
})

const JCTitle = computed(() => {
  return isJCPro.value || route.query.precire === 'true'
    ? `${isJCActive.value ? t('jobManagement.JC.editJobcodePro') : t('jobManagement.JC.createJobcodePro')}`
    : `${isJCActive.value ? t('jobManagement.JC.editJobcode') : t('jobManagement.JC.createJobcode')}`
})
const step = ref('1')
onUnmounted(() => {
  jobcodeDataByBookingId.value = []
  jobCodeQuestions.value = []
  jobcodeGeneralInfo.value.description = ''
  jobcodeGeneralInfo.value.jobcodeTitle = ''
  jobcodeGeneralInfo.value.onboardingTitle = ''
  genAIStore.resetStore()
})
const nextStep = () => {
  const currentStep = parseInt(step.value)
  if (currentStep < 5) {
    step.value = `${currentStep + 1}`
  }
}
const handleStepChange = (val: string) => {
  if (Number(step.value) > +val) {
    step.value = val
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
      message: `${
        jobAdDetail.value?.activ
          ? t('jobManagement.JC.updatedSuccessfully')
          : t('jobManagement.JC.publishedSuccessfully')
      }`,
    })
    navigateTo('/recruiter/jobManagement')
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  try {
    loading.value = true
    if (!jobAd.value && !isConnected.value) {
      await getJobCodeByBookingId(bookingId.value)
    } else if (jobAd.value && isConnected.value) {
      await getJobCodeByBookingId(bookingId.value)
      await getJobAdById({
        bookingId: bookingId.value,
        companyId: companyId.value,
      })
    } else {
      await getJobAdById({
        bookingId: bookingId.value,
        companyId: companyId.value,
      })
    }
    loading.value = false
  } catch (e) {
    loading.value = false
    console.log('e: ', e)
  }
})
</script>
