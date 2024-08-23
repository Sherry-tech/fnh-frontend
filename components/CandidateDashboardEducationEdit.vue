<template>
  <form class="grid grid-cols-12 gap-4" @submit.prevent="handleSave">
    <BaseInput class="col-span-6" name="university" type="text" label="University" required />
    <BaseInput class="col-span-6" name="courseName" type="text" label="Course of studies" required />
    <BaseSelect
      class="col-span-6"
      name="graduationType"
      type="text"
      label="Graduation Type"
      :options="graduationTypes"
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
    <BaseCheckbox class="col-span-12" name="isPresent" :message="$t('I currently study here')" />
    <BaseTextarea class="col-span-12" name="focus" type="text" label="Focus" required />

    <div class="col-span-12 flex justify-end gap-4">
      <BaseButton v-if="education" severity="danger" @click="handleDelete">{{ $t('Delete') }}</BaseButton>
      <BaseButton v-else @click="close">{{ $t('Close') }}</BaseButton>
      <BaseButton type="submit" severity="secondary">{{ $t('Save') }}</BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { AddEducationPayload, CandidateEducation } from '~/ts/types/candidate.types'
import type { SelectValue } from '~/ts/types/general.types'

const { $dayjs } = useNuxtApp()

const props = defineProps<{ education?: CandidateEducation }>()

const { t } = useI18n()
const { confirm } = useConfirm()
const { graduationTypes } = useGraduationTypes()
const { updateEducation, addEducation, deleteEducation, getDetails } = useCandidateStore()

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
      university: yup.string().required(),
      courseName: yup.string().required(),
      graduationType: selectInput('Please select career stage'),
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

if (props.education)
  setValues({
    university: props.education?.university,
    courseName: props.education?.courseName,
    graduationType: graduationTypes.value.find((item: SelectValue) => item.value === props.education?.graduationType),
    date: `${props.education?.courseFromMonth}/${props.education?.courseFromYear}`,
    dateRange: datesArray({
      fromMonth: props.education?.courseFromMonth,
      fromYear: props.education?.courseFromYear,
      toMonth: props.education?.courseToMonth,
      toYear: props.education?.courseToYear,
    }),
    isPresent: props.education?.courseToMonth === '-1' ? true : false,
    focus: props.education?.focus,
  })

const emit = defineEmits<{
  close: [value: boolean]
}>()

const close = () => {
  emit('close', true)
}

const handleSave = handleSubmit(async values => {
  if (!props.education) return
  const mapDates = () => {
    const dates = {
      courseFromMonth: '',
      courseFromYear: '',
      courseToMonth: '',
      courseToYear: '',
    }

    if (values.isPresent) {
      const fromDate = values.date.split('/')
      dates.courseFromMonth = fromDate[0]
      dates.courseFromYear = fromDate[1]
    }
    if (values.dateRange) {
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
      id: props.education?._id.$oid,
      university: values.university,
      courseName: values.courseName,
      graduationType: values.graduationType.value,
      focus: values.focus,
      ...mapDates(),
    }
    props.education ? await updateEducation(payload) : await addEducation(payload)
    await getDetails({ disableLoader: true })
    close()
  } catch (e) {
    console.error(e)
  }
})

const handleDelete = async () => {
  const confirmResponse = await confirm({
    title: t('Delete Education?'),
    message: t('Are you sure you want to delete this education?'),
  })
  if (confirmResponse.rejected) return
  if (!props.education) return
  await deleteEducation(props.education?._id.$oid)
  await getDetails({ disableLoader: true })
  close()
}
</script>
