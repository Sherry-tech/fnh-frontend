<template>
  <div class="flex flex-col gap-y-6">
    <div class="flex flex-col gap-y-6">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BaseSelect
          id="amount-of-attempts"
          :defaultValue="values.attempts"
          v-model="values.attempts"
          option-value="value"
          name="amount-of-attempts"
          :label="$t('jobManagement.JC.amountOfAttempts')"
          :options="attemptOptions"
          :placeholder="$t('jobManagement.JC.selectAmountOfAttempts')"
        />
        <BaseSelect
          id="amount-of-additional-request"
          :defaultValue="values.additionalRequest"
          v-model="values.additionalRequest"
          name="amount-of-additional-request"
          option-value="value"
          :label="$t('jobManagement.JC.amountOfAdditionalRequest')"
          :options="additionalRequestOptions"
          :placeholder="$t('jobManagement.JC.selectAmountOfAdditionalRequest')"
        />
      </div>
      <div class="flex flex-col gap-y-4">
        <h3 class="text-lg font-semibold">{{ $t('jobManagement.JC.interviewLogic') }}</h3>
        <div class="flex items-center gap-x-8">
          <div class="flex items-center gap-x-2">
            <span>{{ $t('jobManagement.JC.continue') }}</span>
            <BaseToggleSwitch :defaultValue="values.continueInterview" v-model="values.continueInterview" />
          </div>
          <div class="flex items-center gap-x-2">
            <span>{{ $t('jobManagement.JC.upload') }}</span>
            <BaseToggleSwitch :defaultValue="values.upload" v-model="values.upload" />
          </div>
        </div>
      </div>
      <div>
        <h3 class="mb-2 text-lg font-semibold">{{ $t('jobManagement.JC.departments') }}</h3>
        <p class="mb-2 text-gray-500">{{ $t('jobManagement.JC.departmentsHint') }}</p>
        <BaseMultiSelect
          :showToggleAll="false"
          display="chip"
          v-model="values.departments"
          option-value="value"
          name="department"
          :options="departmentOptions!"
          :placeholder="$t('jobManagement.JC.enterDepartments')"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const { jobcodeSettings } = storeToRefs(useJobcodeStore())

const values = reactive({
  attempts: jobcodeSettings.value.attempts,
  additionalRequest: jobcodeSettings.value.additionalRequest,
  continueInterview: jobcodeSettings.value.continueInterview,
  upload: jobcodeSettings.value.upload,
  requestAttemptManual: jobcodeSettings.value.requestAttemptManual,
  departments: jobcodeSettings.value.departments,
})

const departmentOptions = computed(() => {
  recruiterInfo.value?.corporateInfo.companyDepartment.map(depart => {
    return {
      label: depart,
      value: depart,
    }
  })
})

watch(
  values,
  newData => {
    jobcodeSettings.value.attempts = newData.attempts
    jobcodeSettings.value.additionalRequest = newData.additionalRequest
    jobcodeSettings.value.continueInterview = newData.continueInterview
    jobcodeSettings.value.upload = newData.upload
    jobcodeSettings.value.departments = newData.departments
    jobcodeSettings.value.requestAttemptManual = newData.additionalRequest === 0 || newData.additionalRequest === -2
  },
  { deep: true },
)

const attemptOptions = [
  { value: 1, label: t('jobManagement.JC.oneAttempt') },
  { value: 2, label: t('jobManagement.JC.twoAttempts') },
  { value: 3, label: t('jobManagement.JC.threeAttempts') },
  { value: -1, label: t('jobManagement.JC.endlessAttempts') },
]

const additionalRequestOptions = [
  { value: 0, label: t('jobManagement.JC.manual') },
  { value: 1, label: t('jobManagement.JC.oneAttempt') },
  { value: 2, label: t('jobManagement.JC.twoAttempts') },
  { value: -1, label: t('jobManagement.JC.endless') },
  { value: -2, label: t('jobManagement.JC.noRequest') },
]
</script>
