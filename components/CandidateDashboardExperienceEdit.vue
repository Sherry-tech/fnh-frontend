<template>
  <form class="grid grid-cols-12 gap-4" @submit.prevent="handleSave">
    <BaseInput class="col-span-6" name="position" type="text" label="Position" required />
    <BaseSelect
      class="col-span-6"
      name="employmentType"
      type="text"
      label="Employment Type"
      :options="employmentTypes"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="fieldOfActivity"
      type="text"
      label="Field of Activity"
      :options="fieldsOfActivity"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="careerStage"
      type="text"
      label="Career Stage"
      :options="careerStages"
      required
    />
    <BaseDatePicker
      v-if="values.isPresent"
      class="col-span-6"
      name="date"
      type="text"
      label="Period"
      view="month"
      selectionMode="single"
      dateFormat="mm/yy"
      required
    />
    <BaseDatePicker
      v-else
      class="col-span-6"
      name="dateRange"
      type="text"
      label="Period"
      view="month"
      selectionMode="range"
      dateFormat="mm/yy"
      required
    />
    <BaseCheckbox class="col-span-12" name="isPresent" :message="$t('I currently work here')" />
    <BaseTextarea class="col-span-12" name="focus" type="text" label="Focus" required />
    <BaseInput class="col-span-6" name="companyName" type="text" label="Company Name" required />
    <BaseSelect class="col-span-6" name="industry" type="text" label="Industry" :options="industryList" required />
    <BaseSelect
      class="col-span-6"
      name="numberofEmployees"
      type="text"
      label="Number of Employees"
      :options="employeeNumbers"
    />
    <BaseInput class="col-span-6" name="website" type="text" label="Website" />
    <div class="col-span-12 flex justify-end gap-4">
      <BaseButton v-if="experience" severity="danger" @click="handleDelete">{{ $t('Delete') }}</BaseButton>
      <BaseButton v-else @click="close">{{ $t('Close') }}</BaseButton>
      <BaseButton type="submit" severity="secondary">{{ $t('Save') }}</BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { AddExperiencePayload, CandidatePracticalExp } from '~/ts/types/candidate.types'
import type { SelectValue } from '~/ts/types/general.types'

const { $dayjs } = useNuxtApp()

const props = defineProps<{ experience?: CandidatePracticalExp }>()

const { t } = useI18n()
const { confirm } = useConfirm()
const { careerStages } = useCareerStage()
const { employmentTypes } = useEmploymentTypes()
const { fieldsOfActivity } = useFieldsOfActivity()
const { industryList } = useIndustryList()
const { employeeNumbers } = useEmployeeNumbers()

const { updateExperience, addExperience, deleteExperience, getDetails } = useCandidateStore()

const selectInput = (errorMsg: string) =>
  yup
    .object()
    .shape({
      label: yup.string().required(errorMsg),
      value: yup.string().required(errorMsg),
    })
    .required()

const { handleSubmit, setValues, values } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      position: yup.string().required(),
      employmentType: selectInput('Please select career stage'),
      fieldOfActivity: selectInput('Please select career stage'),
      careerStage: selectInput('Please select career stage'),
      date: yup
        .string()
        .when('isPresent', {
          is: true,
          then: schema => schema.required(),
          otherwise: schema => schema.optional(),
        })
        .required(),
      dateRange: yup.array(yup.date()).when('isPresent', {
        is: false,
        then: schema => schema.required(),
        otherwise: schema => schema.optional(),
      }),
      isPresent: yup.boolean().oneOf([true, false]).default(false),
      focus: yup.string().required(),
      companyName: yup.string().required(),
      industry: selectInput('Please select career stage'),
      numberofEmployees: selectInput('Please select career stage'),
      website: yup.string(),
    }),
  ),
})

const datesArray = (params: { fromMonth?: string; fromYear?: string; toMonth?: string; toYear?: string }) => {
  return params.toMonth === '-1'
    ? undefined
    : [
        $dayjs(`${params.fromMonth}/${params.fromYear}`, 'MM/YYYY').toDate(),
        $dayjs(`${params.toMonth}/${params.toYear}`, 'MM/YYYY').toDate(),
      ]
}

const setSelectValue = (selectArray: ComputedRef<{ label: string; value: string }[]>, value: string) => {
  return selectArray.value.find((item: SelectValue) => item.value === value)
}

if (props.experience)
  setValues({
    position: props.experience?.position,
    employmentType: setSelectValue(employmentTypes, props.experience.employmentType),
    fieldOfActivity: setSelectValue(fieldsOfActivity, props.experience?.fieldOfActivity),
    careerStage: setSelectValue(careerStages, props.experience?.careerStage),
    date: `${props.experience?.fromMonth}/${props.experience?.fromYear}`,
    dateRange: datesArray({
      fromMonth: props.experience?.fromMonth,
      fromYear: props.experience?.fromYear,
      toMonth: props.experience?.toMonth,
      toYear: props.experience?.toYear,
    }),
    isPresent: props.experience?.toMonth === '-1' ? true : false,
    focus: props.experience?.focus,
    companyName: props.experience?.companyName,
    industry: { label: props.experience?.industry, value: props.experience?.industry },
    numberofEmployees: setSelectValue(employeeNumbers, props.experience?.numberofEmployees),
    website: props.experience?.website,
  })

const emit = defineEmits<{
  close: [value: boolean]
}>()

const close = () => {
  emit('close', true)
}

const handleSave = handleSubmit(async values => {
  if (!props.experience) return
  const mapDates = () => {
    const dates = {
      fromMonth: '',
      fromYear: '',
      toMonth: '',
      toYear: '',
    }
    if (values.isPresent) {
      const fromDate = values.date.split('/')
      dates.fromMonth = fromDate[0]
      dates.fromYear = fromDate[1]
    }
    if (values.dateRange) {
      const fromDate = $dayjs(values.dateRange[0])
      const toDate = $dayjs(values.dateRange[1])
      dates.fromMonth = fromDate.format('MM')
      dates.fromYear = fromDate.format('YYYY')
      dates.toMonth = toDate.format('MM')
      dates.toYear = toDate.format('YYYY')
    }
    return dates
  }

  try {
    const payload: AddExperiencePayload = {
      id: props.experience._id.$oid,
      position: values.position,
      employmentType: values.employmentType.value,
      fieldOfActivity: values.fieldOfActivity.value,
      careerStage: values.careerStage.value,
      focus: values.focus,
      companyName: values.companyName,
      industry: values.industry.value,
      numberofEmployees: values.numberofEmployees.value,
      website: values.website,
      ...mapDates(),
    }
    props.experience ? await updateExperience(payload) : await addExperience(payload)
    await getDetails({ disableLoader: true })
    close()
  } catch (e) {
    console.error(e)
  }
})

const handleDelete = async () => {
  const confirmResponse = await confirm({
    title: t('Delete Experience?'),
    message: t('Are you sure you want to delete this Experience?'),
  })
  if (confirmResponse.rejected) return
  if (!props.experience) return
  await deleteExperience(props.experience?._id.$oid)
  await getDetails({ disableLoader: true })
  close()
}
</script>
