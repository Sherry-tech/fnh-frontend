<template>
  <BaseSection :title="$t('Profile Information')">
    <template #icons>
      <BaseIcon class="cursor-pointer text-2xl prime-times" @click="close" />
    </template>
    <div class="flex flex-row flex-wrap justify-center gap-6">
      <CandidateDashboardProfileImageEdit :profileImage="candidateDetails?.cProfilePic" class="mt-8 min-w-72" />

      <form v-auto-animate class="grid grow grid-cols-12 gap-4" @submit.prevent="submit">
        <BaseSelect
          name="careerStage"
          class="col-span-6"
          type="text"
          label="Career Stage"
          :options="careerStages"
          required
        />
        <BaseInput
          v-if="isStudent(values.careerStage?.value)"
          name="interCourseofStudies"
          class="col-span-6"
          type="text"
          label="Course of studies"
        />
        <BaseInput
          v-if="isStudent(values.careerStage?.value)"
          name="universityName"
          class="col-span-6"
          type="text"
          label="University"
        />
        <BaseInput
          v-if="!isStudent(values.careerStage?.value)"
          name="profession"
          class="col-span-6"
          type="text"
          label="Profession"
        />
        <BaseInput
          v-if="!isStudent(values.careerStage?.value)"
          name="company"
          class="col-span-6"
          type="text"
          label="Company"
        />
        <BaseSelect
          name="highestGraduation"
          class="col-span-6"
          type="text"
          label="Highest Graduation"
          :options="graduationTypes"
        />
        <BaseSelect
          name="employmentType"
          class="col-span-6"
          type="text"
          label="Employment Type"
          :options="employmentTypes"
        />
        <BaseDatePicker
          name="candidateDOB"
          class="col-span-6"
          label="Date of birth"
          dateFormat="yy-mm-dd"
        />

        <BaseTextarea name="address" class="col-span-12" type="text" label="Address" rows="2" />
        <BaseInput name="phone" class="col-span-6" type="text" label="Phone" />
        <BaseSelect name="nationality" class="col-span-6" type="text" label="Nationality" :options="countriesList" />
        <div class="col-span-12 flex justify-end gap-4">
          <BaseButton @click="close">{{ $t('Close') }}</BaseButton>
          <BaseButton type="submit" severity="secondary">{{ $t('Save') }}</BaseButton>
        </div>
      </form>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { SelectValue } from '~/ts/types/general.types'

const { careerStages } = useCareerStage()
const { employmentTypes } = useEmploymentTypes()
const { graduationTypes } = useGraduationTypes()
const { countriesList } = useCountriesList()
const { $dayjs } = useNuxtApp()

const { candidateDetails } = storeToRefs(useCandidateStore())
const { updateProfile, getDetails } = useCandidateStore()

const { handleSubmit, setValues, values } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      careerStage: yup.object().shape({
        label: yup.string().required('Please select career stage'),
        value: yup.string().required('Please select career stage'),
      }),
      profession: yup.string(),
      company: yup.string(),
      interCourseofStudies: yup.string(),
      universityName: yup.string(),
      highestGraduation: yup.object().shape({
        label: yup.string().required('Please select highest graduation'),
        value: yup.string().required('Please select highest graduation'),
      }),
      employmentType: yup.object().shape({
        label: yup.string().required('Please select employment type'),
        value: yup.string().required('Please select employment type'),
      }),
      candidateDOB: yup.date(),
      address: yup.string(),
      phone: yup.string(),
      nationality: yup.object().shape({
        label: yup.string().required('Please select nationality'),
        value: yup.string().required('Please select nationality'),
      }),
    }),
  ),
})

setValues({
  careerStage: careerStages.value.find(
    (careerStage: SelectValue) => careerStage.value === candidateDetails.value?.careerStage,
  ),
  profession: candidateDetails.value?.profession,
  company: candidateDetails.value?.company,
  interCourseofStudies: candidateDetails.value?.interCourseofStudies,
  universityName: candidateDetails.value?.universityName,
  highestGraduation: graduationTypes.value.find(
    (graduation: SelectValue) => graduation.value === candidateDetails.value?.interHigestGraduation,
  ),
  employmentType: employmentTypes.value.find(
    (type: SelectValue) => type.value === candidateDetails.value?.preferdTypeOfHiring,
  ),
  candidateDOB: $dayjs(candidateDetails.value?.candidateDOB).toDate(),
  address: candidateDetails.value?.cAddress,
  phone: candidateDetails.value?.cTelephone,
  nationality: countriesList.value.find(
    (country: SelectValue) => country.value === candidateDetails.value?.candidateNationality,
  ),
})

const isStudent = (careerStage: string | undefined) => careerStage === 'Student'

const submit = handleSubmit(async values => {
  try {
    await updateProfile({
      careerStage: values.careerStage.value,
      profession: values.profession,
      company: values.company,
      interCourseofStudies: values.interCourseofStudies,
      universityName: values.universityName,
      interHigestGraduation: values.highestGraduation.value,
      preferdTypeOfHiring: values.employmentType.value,
      candidateDOB: values.candidateDOB?.toISOString(),
      cAddress: values.address,
      cTelephone: values.phone,
      candidateNationality: values.nationality.value,
    })
    await getDetails({ disableLoader: true })
    close()
  } catch (e) {
    console.error(e)
  }
})

const emit = defineEmits<{
  close: [value: boolean]
}>()

const close = () => {
  emit('close', true)
}
</script>
