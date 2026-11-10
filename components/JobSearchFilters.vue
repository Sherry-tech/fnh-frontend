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
        <BaseInput
          name="jobTitle"
          :label="$t('candidate.jobSearch.filter.jobTitle')"
          :placeholder="$t('candidate.jobSearch.filter.jobTitlePlaceholder')"
          type="text"
        />
        <BaseInput
          name="companyName"
          :label="$t('candidate.jobSearch.filter.company')"
          :placeholder="$t('candidate.jobSearch.filter.companyPlaceholder')"
          type="text"
        />
        <BaseInput
          name="jobLocation"
          :label="$t('candidate.jobSearch.filter.location')"
          :placeholder="$t('candidate.jobSearch.filter.locationPlaceholder')"
          type="text"
        />
        <BaseInput
          name="position"
          :label="$t('candidate.jobSearch.filter.position')"
          :placeholder="$t('candidate.jobSearch.filter.positionPlaceholder')"
          type="text"
        />

        <BaseSelect
          name="businessType"
          :label="$t('candidate.jobSearch.filter.industry')"
          :placeholder="$t('candidate.jobSearch.filter.industryPlaceholder')"
          optionValue="value"
          showClear
          :options="industryList"
        />
        <BaseSelect
          name="employmentType"
          :label="$t('candidate.jobSearch.filter.employmentType')"
          optionValue="value"
          :placeholder="$t('candidate.jobSearch.filter.employmentTypePlaceholder')"
          showClear
          :options="employmentTypes"
        />
        <BaseSelect
          name="careerStage"
          :label="$t('candidate.jobSearch.filter.careerStage')"
          optionValue="value"
          :placeholder="$t('candidate.jobSearch.filter.careerStagePlaceholder')"
          showClear
          :options="careerStages"
        />
        <BaseSelect
          name="graduation"
          :label="$t('candidate.jobSearch.filter.graduation')"
          optionValue="value"
          :placeholder="$t('candidate.jobSearch.filter.graduationPlaceholder')"
          showClear
          :options="graduationTypes"
        />
      </div>
      <div class="mt-6 flex items-center justify-end">
        <BaseButton @click="handleClearFilters" :label="$t('candidate.jobSearch.filter.clear')" class="mr-2" />
        <BaseButton severity="secondary" :label="$t('candidate.jobSearch.filter.apply')" type="submit" />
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

watch(
  () => props.showFilters,
  newVal => {
    const params = useUrlSearchParams('history', {
      removeFalsyValues: true,
      removeNullishValues: true,
    })
    if (newVal) {
      console.log('PARAMS', toRaw(params))
      setValues(params)
    }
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
      businessType: yup.string().trim().nullable(),
      careerStage: yup.string().trim().nullable(),
      emloymentType: yup.string().trim().nullable(),
      graduation: yup.string().trim().nullable(),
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
