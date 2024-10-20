<template>
  <BaseDialog
    dismissableMask
    @hide="handleClose"
    pt:footer="justify-end gap-4"
    v-model:visible="visible"
    pt:title="text-left w-full"
  >
    <form @submit.prevent="filter">
      <div class="grid grid-cols-2 gap-3">
        <BaseInput name="jobTitle" label="Job title" placeholder="Enter job title" type="text" />
        <BaseInput name="companyName" label="Company" placeholder="Enter company" type="text" />
        <BaseInput name="jobLocation" label="Location" placeholder="Enter location" type="text" />
        <BaseInput name="position" label="Position" placeholder="Enter position" type="text" />

        <BaseSelect
          name="businessType"
          label="Industry"
          placeholder="Select industry"
          optionValue="value"
          :options="industryList"
        />
        <BaseSelect
          name="employmentType"
          label="Employment type"
          optionValue="value"
          placeholder="Select employment type"
          :options="employmentTypes"
        />
        <BaseSelect
          name="careerStage"
          label="Career stage"
          optionValue="value"
          placeholder="select career stage"
          :options="careerStages"
        />
        <BaseSelect
          name="graduation"
          label="Graduation"
          optionValue="value"
          placeholder="Select the required graduation"
          :options="graduationTypes"
        />
      </div>
      <div class="mt-6 flex items-center justify-end">
        <BaseButton @click="handleClearFilters" label="Clear" class="mr-2" />
        <BaseButton severity="secondary" label="Apply" type="submit" />
      </div>
    </form>
  </BaseDialog>
</template>

<script setup lang="ts">
import * as yup from 'yup'
const props = defineProps<{
  showFilters: boolean
}>()
const visible = ref<boolean>(props.showFilters)
const emit = defineEmits(['toggleFilters', 'filter', 'clearFilter'])
const { industryList } = useIndustryList()
const { employmentTypes } = useEmploymentTypes()
const { careerStages } = useCareerStage()
const { graduationTypes } = useGraduationTypes()
const params = useUrlSearchParams('history', {
  removeFalsyValues: true,
  removeNullishValues: true,
})

watch(
  () => props.showFilters,
  newVal => {
    if (newVal) setValues(params)
    visible.value = newVal
  },
)

const { handleSubmit, resetForm, setValues, values } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      jobTitle: yup.string().trim(),
      companyName: yup.string().trim(),
      jobLocation: yup.string().trim(),
      position: yup.string().trim(),
      businessType: yup.string().trim(),
      careerStage: yup.string().trim(),
      emloymentType: yup.string().trim(),
      graduation: yup.string().trim(),
    }),
  ),
})

const filter = handleSubmit((values: Record<string, any>) => {
  emit('filter', values)
  handleClose()
})

const handleClearFilters = () => {
  emit('clearFilter', values)
  resetForm()
  handleClose()
}

const handleClose = () => {
  emit('toggleFilters', false)
}
</script>
