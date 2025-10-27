<template>
  <BaseSection :title="$t('candidate.dashboard.profile.title')">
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
          :label="$t('candidate.dashboard.inputs.careerStageLabel')"
          :placeholder="$t('candidate.dashboard.inputs.careerStageLabel')"
          :options="careerStages"
          required
        />
        <BaseInput
          v-if="isStudent(values.careerStage?.value)"
          name="interCourseofStudies"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.courseLabel')"
          :placeholder="$t('candidate.dashboard.inputs.courseLabel')"
        />
        <BaseInput
          v-if="isStudent(values.careerStage?.value)"
          name="universityName"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.universityLabel')"
          :placeholder="$t('candidate.dashboard.inputs.universityLabel')"
        />
        <BaseInput
          v-if="!isStudent(values.careerStage?.value)"
          name="profession"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.professionLabel')"
          :placeholder="$t('candidate.dashboard.inputs.professionLabel')"
        />
        <BaseInput
          v-if="!isStudent(values.careerStage?.value)"
          name="company"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.companyLabel')"
          :placeholder="$t('candidate.dashboard.inputs.companyLabel')"
        />
        <BaseSelect
          name="highestGraduation"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.graduationLabel')"
          :placeholder="$t('candidate.dashboard.inputs.graduationLabel')"
          :options="graduationTypes"
        />
        <BaseSelect
          name="employmentType"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.employmentLabel')"
          :placeholder="$t('candidate.dashboard.inputs.employmentLabel')"
          :options="employmentTypes"
        />
        <BaseDatePicker
          name="candidateDOB"
          class="col-span-6"
          :label="$t('candidate.dashboard.inputs.dobLabel')"
          :placeholder="$t('candidate.dashboard.inputs.dobLabel')"
          dateFormat="yy-mm-dd"
          :minDate="dayjs().subtract(70, 'year').toDate()"
          :maxDate="dayjs().subtract(12, 'year').toDate()"
        />

        <BaseTextarea
          name="address"
          class="col-span-12"
          type="text"
          :label="$t('candidate.dashboard.inputs.addressLabel')"
          :placeholder="$t('candidate.dashboard.inputs.addressLabel')"
          rows="2"
        />
        <BaseInput
          name="phone"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.phoneLabel')"
          :placeholder="$t('candidate.dashboard.inputs.phoneLabel')"
        />
        <BaseSelect
          name="nationality"
          class="col-span-6"
          type="text"
          :label="$t('candidate.dashboard.inputs.nationalityLabel')"
          :placeholder="$t('candidate.dashboard.inputs.nationalityLabel')"
          :options="countriesList"
        />
        <div class="col-span-12 flex justify-end gap-4">
          <BaseButton @click="close">{{ $t('global.buttons.close') }}</BaseButton>
          <BaseButton type="submit" severity="secondary">{{ $t('global.buttons.save') }}</BaseButton>
        </div>
      </form>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import dayjs from '#build/dayjs.imports.mjs'
import * as yup from 'yup'
import type { CandidateDetailsResponse } from '~/ts/types/candidate.types'
import type { SelectValue } from '~/ts/types/general.types'

const props = defineProps<{
  candidateDetails?: CandidateDetailsResponse
}>()

const { careerStages } = useCareerStage()
const route = useRoute('candidate-profile-id')
const { employmentTypes } = useEmploymentTypes()
const { graduationTypes } = useGraduationTypes()
const { recruiterInfo } = storeToRefs(useRecruiterStore())
const { countriesList } = useCountriesList()
const { $dayjs } = useNuxtApp()
const { isRecruiter } = storeToRefs(useAuthStore())

const { updateProfile, getDetails, updateProfileByRec, getDetailsById } = useCandidateStore()

const { handleSubmit, setValues, values } = useForm({
  keepValuesOnUnmount: true,
  validationSchema: toTypedSchema(
    yup.object({
      careerStage: yup.object().shape({
        label: yup.string().required(),
        value: yup.string().required(),
      }),
      profession: yup.string(),
      company: yup.string(),
      interCourseofStudies: yup.string(),
      universityName: yup.string(),
      highestGraduation: yup.object().shape({
        label: yup.string(),
        value: yup.string(),
      }),
      employmentType: yup.object().shape({
        label: yup.string(),
        value: yup.string(),
      }),
      candidateDOB: yup.date(),
      address: yup.string(),
      phone: yup.string(),
      nationality: yup.object().shape({
        label: yup.string(),
        value: yup.string(),
      }),
    }),
  ),
})

setValues({
  careerStage: careerStages.value.find(
    (careerStage: SelectValue) => careerStage.value === props?.candidateDetails?.careerStage,
  ),
  profession: props?.candidateDetails?.profession,
  company: props?.candidateDetails?.company,
  interCourseofStudies: props?.candidateDetails?.interCourseofStudies,
  universityName: props?.candidateDetails?.universityName,
  highestGraduation: graduationTypes.value.find(
    (graduation: SelectValue) => graduation.value === props?.candidateDetails?.interHigestGraduation,
  ),
  employmentType: employmentTypes.value.find(
    (type: SelectValue) => type.value === props?.candidateDetails?.preferdTypeOfHiring,
  ),
  candidateDOB: props?.candidateDetails?.candidateDOB
    ? $dayjs(props?.candidateDetails?.candidateDOB).toDate()
    : undefined,
  address: props?.candidateDetails?.cAddress,
  phone: props?.candidateDetails?.cTelephone,
  nationality: countriesList.value.find(
    (country: SelectValue) => country.value === props?.candidateDetails?.candidateNationality,
  ),
})

const isStudent = (careerStage: string | undefined) => careerStage === 'Student'

const submit = handleSubmit(async values => {
  try {
    if (isRecruiter.value) {
      await updateProfileByRec({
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
        candidateEmail: props.candidateDetails?.userEmail,
      })
      await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    } else {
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
    }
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
