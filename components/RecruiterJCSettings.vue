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
          label="Amount of attempts"
          :options="attemptOptions"
          placeholder="Select amount of attempts"
        />
        <BaseSelect
          id="amount-of-additional-request"
          :defaultValue="values.additionalRequest"
          v-model="values.additionalRequest"
          name="amount-of-additional-request"
          option-value="value"
          label="Amount of additional request"
          :options="additionalRequestOptions"
          placeholder="Select amount of additional request"
        />
      </div>
      <div class="flex flex-col gap-y-4">
        <h3 class="text-lg font-semibold">Interview Logic</h3>
        <div class="flex items-center gap-x-8">
          <div class="flex items-center gap-x-2">
            <span>Continue</span>
            <BaseToggleSwitch :defaultValue="values.continueInterview" v-model="values.continueInterview" />
          </div>
          <div class="flex items-center gap-x-2">
            <span>Upload</span>
            <BaseToggleSwitch :defaultValue="values.upload" v-model="values.upload" />
          </div>
        </div>
      </div>
      <div>
        <h3 class="mb-2 text-lg font-semibold">Departments</h3>
        <p class="mb-2 text-gray-500">{{ $t('jobAdEdit.departmentsHint') }}</p>
        <BaseMultiSelect
          :showToggleAll="false"
          display="chip"
          v-model="values.departments"
          option-value="value"
          name="department"
          :options="departmentOptions!"
          :placeholder="$t('jobAdEdit.enterDepartments')"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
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
  { value: 1, label: '1 Attempt' },
  { value: 2, label: '2 Attempts' },
  { value: 3, label: '3 Attempts' },
  { value: -1, label: 'Endless Attempts' },
]

const additionalRequestOptions = [
  { value: 0, label: 'Manual' },
  { value: 1, label: '1 Attempt' },
  { value: 2, label: '2 Attempts' },
  { value: -1, label: 'Endless' },
  { value: -2, label: 'No request' },
]
</script>
