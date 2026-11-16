<template>
  <form class="grid grid-cols-12 gap-4" ref="form" @submit.prevent="handleSave">
    <BaseInput
      class="col-span-6"
      name="position"
      type="text"
      :label="$t('candidate.dashboard.inputs.position')"
      :placeholder="$t('candidate.dashboard.inputs.position')"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="employmentType"
      type="text"
      :label="$t('candidate.dashboard.inputs.employmentLabel')"
      :placeholder="$t('candidate.dashboard.inputs.employmentLabel')"
      :options="employmentTypes"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="fieldOfActivity"
      type="text"
      :label="$t('candidate.dashboard.inputs.fieldOfActivityLabel')"
      :placeholder="$t('candidate.dashboard.inputs.fieldOfActivityLabel')"
      :options="fieldsOfActivity"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="careerStage"
      type="text"
      :label="$t('candidate.dashboard.inputs.careerStageLabel')"
      :placeholder="$t('candidate.dashboard.inputs.careerStageLabel')"
      :options="careerStages"
      required
    />
    <BaseDatePicker
      v-if="values.isPresent"
      class="col-span-6"
      name="date"
      type="text"
      :label="$t('candidate.dashboard.inputs.periodLabel')"
      :placeholder="$t('candidate.dashboard.inputs.periodLabel')"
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
      :label="$t('candidate.dashboard.inputs.periodLabel')"
      :placeholder="$t('candidate.dashboard.inputs.startEndPeriodLabel')"
      view="month"
      selectionMode="range"
      dateFormat="mm/yy"
      required
    />
    <BaseCheckbox class="col-span-12" name="isPresent" :message="$t('candidate.dashboard.inputs.currentExpLabel')" />
    <BaseTextarea
      class="col-span-12"
      name="focus"
      type="text"
      :label="$t('candidate.dashboard.inputs.focusLabel')"
      :placeholder="$t('candidate.dashboard.inputs.focusLabel')"
      required
    />
    <BaseInput
      class="col-span-6"
      name="companyName"
      type="text"
      :label="$t('candidate.dashboard.inputs.companyLabel')"
      :placeholder="$t('candidate.dashboard.inputs.companyLabel')"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="industry"
      type="text"
      :label="$t('candidate.dashboard.inputs.industryLabel')"
      :placeholder="$t('candidate.dashboard.inputs.industryLabel')"
      :options="industryList"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="numberofEmployees"
      type="text"
      :label="$t('candidate.dashboard.inputs.numberOfEmployees')"
      :placeholder="$t('candidate.dashboard.inputs.numberOfEmployees')"
      :options="employeeNumbers"
      required
    />
    <BaseInput
      class="col-span-6"
      name="website"
      type="text"
      :label="$t('candidate.dashboard.inputs.website')"
      :placeholder="$t('candidate.dashboard.inputs.website')"
    />
    <div class="col-span-12 flex justify-end gap-4">
      <BaseButton v-if="experience" severity="danger" @click="handleDelete">{{
        $t('global.buttons.delete')
      }}</BaseButton>
      <BaseButton v-else @click="close">{{ $t('global.buttons.close') }}</BaseButton>
      <BaseButton
        type="submit"
        severity="secondary"
        :label="$t('global.buttons.save')"
        :loading="isSubmitting"
        @click="handleValidate"
      />
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { AddExperiencePayload, CandidatePracticalExp } from '~/ts/types/candidate.types'
import type { SelectValue } from '~/ts/types/general.types'

const { $dayjs } = useNuxtApp()

const props = defineProps<{ experience?: CandidatePracticalExp }>()
const { isRecruiter } = useAuthStore()
const route = useRoute('candidate-profile-id')
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const { t } = useI18n()
const { confirm } = useConfirm()
const { careerStages } = useCareerStage()
const { employmentTypes } = useEmploymentTypes()
const { fieldsOfActivity } = useFieldsOfActivity()
const { industryList } = useIndustryList()
const { employeeNumbers } = useEmployeeNumbers()
const form = ref<HTMLFormElement>()

const { updateExperience, addExperience, deleteExperience, getDetails, getDetailsById, candidateDetailsById } =
  useCandidateStore()

const selectInput = () =>
  yup.object().shape({
    label: yup.string().required(),
    value: yup.string().required(),
  })

const { handleSubmit, setValues, values, isSubmitting, validate } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      position: yup.string().required(),
      employmentType: selectInput(),
      fieldOfActivity: selectInput(),
      careerStage: selectInput(),
      date: yup.date().when('isPresent', {
        is: true,
        then: schema => schema.required(),
        otherwise: schema => schema.optional(),
      }),
      dateRange: yup.mixed<Date[]>().when('isPresent', {
        is: false,
        then: () => yup.tuple([yup.date().required(), yup.date().required(() => t('global.yup.endPeriod'))]).required(),
        otherwise: schema => schema.optional(),
      }),
      isPresent: yup.boolean().oneOf([true, false]).default(false),
      focus: yup.string().required(),
      companyName: yup.string().required(),
      industry: selectInput(),
      numberofEmployees: selectInput(),
      website: yup.string(),
    }),
  ),
})

const datesArray = (params: { fromMonth: string; fromYear: string; toMonth: string; toYear: string }) => {
  const isCurrentExperience = ['', '-1'].includes(params.toMonth)
  if (isCurrentExperience && !values.isPresent) return undefined
  return [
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
    isPresent: ['', '-1'].includes(props.experience?.toMonth),
    date: $dayjs(`${props.experience.fromMonth}/${props.experience.fromYear}`, 'MM/YYYY').toDate(),
    dateRange: datesArray({
      fromMonth: props.experience?.fromMonth,
      fromYear: props.experience?.fromYear,
      toMonth: props.experience?.toMonth,
      toYear: props.experience?.toYear,
    }),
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

const handleValidate = async () => {
  const { valid } = await validate()
  if (!valid) form.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const handleSave = handleSubmit(async values => {
  const mapDates = () => {
    const dates = {
      fromMonth: '',
      fromYear: '',
      toMonth: '-1',
      toYear: '-1',
    }
    if (values.isPresent) {
      const fromDate = $dayjs(values.date)
      dates.fromMonth = fromDate.format('MM')
      dates.fromYear = fromDate.format('YYYY')
    } else {
      const fromDate = $dayjs(values.dateRange?.[0])
      const toDate = $dayjs(values.dateRange?.[1])
      dates.fromMonth = fromDate.format('MM')
      dates.fromYear = fromDate.format('YYYY')
      dates.toMonth = toDate.format('MM')
      dates.toYear = toDate.format('YYYY')
    }
    return dates
  }

  try {
    const payload: AddExperiencePayload = {
      id: props.experience?._id.$oid || '',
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
    if (isRecruiter) payload.candidateEmail = candidateDetailsById?.userEmail
    props.experience ? await updateExperience(payload) : await addExperience(payload)
    if (isRecruiter) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    else await getDetails({ disableLoader: true })
    close()
  } catch (e) {
    console.error(e)
  }
})

const handleDelete = async () => {
  const confirmResponse = await confirm({
    title: t('candidate.dashboard.experience.confirmExpDeleteTitle'),
    message: t('candidate.dashboard.experience.confirmExpDeleteMsg'),
  })
  if (confirmResponse.rejected) return
  if (!props.experience) return
  await deleteExperience(props.experience?._id.$oid)
  await getDetails({ disableLoader: true })
  close()
}
</script>
