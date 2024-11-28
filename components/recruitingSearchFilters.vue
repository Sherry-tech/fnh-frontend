<template>
  <BaseDialog
    dismissableMask
    @hide="handleClose"
    pt:footer="justify-end gap-4"
    v-model:visible="visible"
    pt:title="text-left w-full"
  >
    <form @submit.prevent="filter">
      <div class="grid grid-cols-2 gap-5">
        <BaseSelect
          name="nationality"
          label="Industry"
          placeholder="Select industry"
          optionValue="value"
          :options="countriesList"
        />
        <BaseSelect
          name="employmenttype"
          label="Employment type"
          optionValue="value"
          placeholder="Select employment type"
          :options="employmentTypes"
        />
        <BaseSelect
          name="careerstage"
          label="Career stage"
          optionValue="value"
          placeholder="select career stage"
          :options="careerStages"
        />
        <BaseSelect
          name="highesteducation"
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
const { countriesList } = useCountriesList()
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
      nationality: yup.string().trim(),
      employmenttype: yup.string().trim(),
      careerstage: yup.string().trim(),
      highesteducation: yup.string().trim(),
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
