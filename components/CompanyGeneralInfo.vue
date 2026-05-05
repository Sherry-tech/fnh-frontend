<template>
  <BaseSection v-if="companyInfo" :title="$t('recruiter.settings.companyInfo.generalInformation')" border>
    <template #icons>
      <BaseIcon v-if="!editMode" class="prime cursor-pointer prime-pencil" @click="toggleEditMode" />
    </template>
    <div v-if="!editMode" class="grid grid-cols-2 gap-4">
      <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.name') }}</div>
      <div>{{ companyInfo.compName }}</div>
      <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.industry') }}</div>
      <div>{{ industryLabel }}</div>
      <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.numberOfEmployees') }}</div>
      <div>{{ employeeNumberLabel }}</div>
      <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.phoneNumber') }}</div>
      <div>{{ companyInfo.companyTelephone }}</div>
    </div>
    <form v-else @submit.prevent="onSubmit">
      <div class="grid grid-cols-2 gap-4">
        <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.name') }}</div>
        <BaseInput name="compName" type="text" v-model="compName" :error="errors.compName" />
        <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.industry') }}</div>
        <BaseSelect
          name="compType"
          v-model="compType"
          :options="industryList"
          option-label="label"
          option-value="value"
        />
        <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.numberOfEmployees') }}</div>
        <BaseSelect
          name="numberofEmployees"
          v-model="numberofEmployees"
          :options="employeeNumbers"
          option-label="label"
          option-value="value"
        />
        <div class="font-semibold">{{ $t('recruiter.settings.companyInfo.phoneNumber') }}</div>
        <BaseInput name="companyTelephone" type="text" v-model="companyTelephone" />
      </div>
      <div class="mt-4 flex justify-end gap-4">
        <BaseButton theme="secondary" @click="onCancel">{{ $t('recruiter.settings.companyInfo.cancel') }}</BaseButton>
        <BaseButton type="submit">{{ $t('recruiter.settings.companyInfo.save') }}</BaseButton>
      </div>
    </form>
  </BaseSection>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '~/stores/authStore'
import { useRecruiterStore } from '~/stores/recruiterStore'
import useIndustryList from '~/composables/useIndustryList'
import useEmployeeNumbers from '~/composables/useEmployeeNumbers'
import { useForm, useField } from 'vee-validate'
import { object, string } from 'yup'
import BaseSection from '~/components/base/Section.vue'
import BaseInput from '~/components/base/Input.vue'
import BaseSelect from '~/components/base/Select.vue'
import BaseButton from '~/components/base/Button.vue'

interface CompanyInfoPayload {
  compName: string
  compType: string
  numberofEmployees: string
  companyTelephone: string
}

const authStore = useAuthStore()
const recruiterStore = useRecruiterStore()
const { industryList } = useIndustryList()
const { employeeNumbers } = useEmployeeNumbers()

const companyInfo = computed(() => authStore.companyInfo)

const editMode = ref(false)

const validationSchema = object({
  compName: string().required('Company name is required'),
})

const { handleSubmit, errors, setValues } = useForm({
  validationSchema,
  initialValues: {
    compName: companyInfo.value?.compName,
    compType: companyInfo.value?.compType,
    numberofEmployees: companyInfo.value?.numberofEmployees,
    companyTelephone: companyInfo.value?.companyTelephone,
  },
})

const { value: compName } = useField<string>('compName')
const { value: compType } = useField<string>('compType')
const { value: numberofEmployees } = useField<string>('numberofEmployees')
const { value: companyTelephone } = useField<string>('companyTelephone')

const industryLabel = computed(() => {
  return (
    industryList.value.find((i: { value: string; label: string }) => i.value === companyInfo.value?.compType)?.label ||
    companyInfo.value?.compType
  )
})

const employeeNumberLabel = computed(() => {
  return (
    employeeNumbers.value.find(
      (e: { value: string; label: string }) => e.value === companyInfo.value?.numberofEmployees,
    )?.label || companyInfo.value?.numberofEmployees
  )
})

const setFormValues = () => {
  setValues({
    compName: companyInfo.value?.compName,
    compType: companyInfo.value?.compType,
    numberofEmployees: companyInfo.value?.numberofEmployees,
    companyTelephone: companyInfo.value?.companyTelephone,
  })
}

const toggleEditMode = () => {
  editMode.value = !editMode.value
  if (editMode.value) {
    setFormValues()
  }
}

const onCancel = () => {
  editMode.value = false
}

const onSubmit = handleSubmit(async values => {
  await recruiterStore.updateCompanyInfo(values as CompanyInfoPayload)
  editMode.value = false
  await authStore.getCompanyInfo()
})
</script>
