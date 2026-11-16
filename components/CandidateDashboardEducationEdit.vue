<template>
  <form ref="form" class="grid grid-cols-12 gap-4" @submit.prevent="handleSave">
    <BaseInput
      class="col-span-6"
      name="university"
      type="text"
      :label="$t('candidate.dashboard.inputs.universityLabel')"
      :placeholder="$t('candidate.dashboard.inputs.universityLabel')"
      required
    />
    <BaseInput
      class="col-span-6"
      name="courseName"
      type="text"
      :label="$t('candidate.dashboard.inputs.courseLabel')"
      :placeholder="$t('candidate.dashboard.inputs.courseLabel')"
      required
    />
    <BaseSelect
      class="col-span-6"
      name="graduationType"
      type="text"
      :label="$t('candidate.dashboard.inputs.graduationTypeLabel')"
      :placeholder="$t('candidate.dashboard.inputs.graduationTypeLabel')"
      :options="graduationTypes"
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
    <BaseCheckbox
      class="col-span-6 col-start-7"
      name="isPresent"
      :message="$t('candidate.dashboard.inputs.currentStudyLabel')"
    />
    <BaseTextarea
      class="col-span-12"
      name="focus"
      type="text"
      :label="$t('candidate.dashboard.inputs.focusLabel')"
      :placeholder="$t('candidate.dashboard.inputs.focusLabel')"
      required
    />

    <div class="col-span-12 flex justify-end gap-4">
      <BaseButton v-if="education" severity="danger" @click="handleDelete">{{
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
import type { AddEducationPayload, CandidateEducation } from '~/ts/types/candidate.types'
import type { SelectValue } from '~/ts/types/general.types'

const { $dayjs } = useNuxtApp()

const props = defineProps<{ education?: CandidateEducation }>()
const { isRecruiter } = useAuthStore()
const route = useRoute('candidate-profile-id')
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const { t } = useI18n()
const { confirm } = useConfirm()
const { graduationTypes } = useGraduationTypes()
const { updateEducation, addEducation, deleteEducation, getDetails, getDetailsById, candidateDetailsById } =
  useCandidateStore()
const form = ref<HTMLFormElement>()

const selectInput = () =>
  yup.object().shape({
    label: yup.string().required(),
    value: yup.string().required(),
  })

const { handleSubmit, setValues, values, isSubmitting, validate } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      university: yup.string().required(),
      courseName: yup.string().required(),
      graduationType: selectInput(),
      date: yup
        .date()
        .when('isPresent', {
          is: true,
          then: schema => schema.required(),
          otherwise: schema => schema.optional(),
        })
        .required(),
      dateRange: yup.mixed<Date[]>().when('isPresent', {
        is: false,
        then: () => yup.tuple([yup.date().required(), yup.date().required(() => t('global.yup.endPeriod'))]).required(),
        otherwise: schema => schema.optional(),
      }),
      isPresent: yup.boolean().oneOf([true, false]).default(false),
      focus: yup.string().required(),
    }),
  ),
})

const datesArray = (params: { fromMonth: string; fromYear: string; toMonth: string; toYear: string }) => {
  const isCurrentEducation = ['', '-1'].includes(params.toMonth)
  if (isCurrentEducation && !values.isPresent) return undefined
  return [
    $dayjs(`${params.fromMonth}/${params.fromYear}`, 'MM/YYYY').toDate(),
    $dayjs(`${params.toMonth}/${params.toYear}`, 'MM/YYYY').toDate(),
  ]
}

if (props.education)
  setValues({
    university: props.education?.university,
    courseName: props.education?.courseName,
    graduationType: graduationTypes.value.find((item: SelectValue) => item.value === props.education?.graduationType),
    date: $dayjs(`${props.education.courseFromMonth}/${props.education.courseFromYear}`, 'MM/YYYY').toDate(),
    dateRange: datesArray({
      fromMonth: props.education?.courseFromMonth,
      fromYear: props.education?.courseFromYear,
      toMonth: props.education?.courseToMonth,
      toYear: props.education?.courseToYear,
    }),
    isPresent: ['', '-1'].includes(props.education?.courseToMonth) ? true : false,
    focus: props.education?.focus,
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
      courseFromMonth: '',
      courseFromYear: '',
      courseToMonth: '-1',
      courseToYear: '-1',
    }

    if (values.isPresent) {
      const fromDate = $dayjs(values.date)
      dates.courseFromMonth = fromDate.format('MM')
      dates.courseFromYear = fromDate.format('YYYY')
    } else if (values.dateRange) {
      const fromDate = $dayjs(values.dateRange[0])
      const toDate = $dayjs(values.dateRange[1])
      dates.courseFromMonth = fromDate.format('MM')
      dates.courseFromYear = fromDate.format('YYYY')
      dates.courseToMonth = toDate.format('MM')
      dates.courseToYear = toDate.format('YYYY')
    }

    return dates
  }

  try {
    const payload: AddEducationPayload = {
      id: props.education?._id.$oid || '',
      university: values.university,
      courseName: values.courseName,
      graduationType: values.graduationType.value,
      focus: values.focus,
      ...mapDates(),
    }
    if (isRecruiter) payload.candidateEmail = candidateDetailsById?.userEmail
    props.education ? await updateEducation(payload) : await addEducation(payload)
    if (isRecruiter) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    else await getDetails({ disableLoader: true })
    close()
  } catch (e) {
    console.error(e)
  }
})

const handleDelete = async () => {
  const confirmResponse = await confirm({
    title: t('candidate.dashboard.education.confirmEduDeleteTitle'),
    message: t('candidate.dashboard.education.confirmEduDeleteMsg'),
  })
  if (confirmResponse.rejected) return
  if (!props.education) return
  await deleteEducation(props.education?._id.$oid)
  await getDetails({ disableLoader: true })
  close()
}
</script>
