<template>
  <form @submit.prevent="handleSave">
    <div>
      <BaseSection title="General Information" class="mb-4" border>
        <div class="grid grid-cols-2 gap-x-8 gap-y-4">
          <BaseInput type="text" label="Job title" name="jobTitle" placeholder="Enter job title" required />
          <BaseSelect label="Graduation" name="graduationType" :options="graduations" required option-value="value" />
          <div class="flex items-end gap-4">
            <BaseInput label="Salary" name="salary" placeholder="Enter salary" type="text" />
            <BaseSelect name="salaryType" :options="salaryTypes" option-value="value" />
          </div>
          <BaseSelect label="Career stage" name="careerStage" :options="careerStages" required option-value="value" />
          <BaseInput type="text" label="Position" name="position" placeholder="Enter position" required />
          <BaseMultiSelect
            label="Industry"
            name="businessType"
            :selectionLimit="3"
            pt:label="flex-wrap"
            :options="industries"
            :showToggleAll="false"
            display="chip"
            required
            option-value="value"
          />
          <BaseSelect
            label="Employment type"
            name="employmentType"
            :options="employmentTypes"
            required
            option-value="value"
          />
          <BaseMultiSelect
            label="Field of Activity"
            name="fieldOfActivity"
            :selectionLimit="3"
            pt:label="flex-wrap"
            display="chip"
            :showToggleAll="false"
            :options="fieldsOfActivity"
            required
            multiple
            option-value="value"
          />
          <BaseInput type="text" label="Location" name="jobLocation" placeholder="Enter location" required />
        </div>
      </BaseSection>
      <BaseSection title="Present your company" class="relative mb-4" border required>
        <BaseEditor
          name="presentYourCompany"
          ref="editor"
          editorStyle="height: 320px"
          v-model="descriptions.presentYourCompany"
          @change="event => handleWordCount(event, 'presentYourCompany')"
        />
        <div
          class="absolute bottom-2 right-2 text-sm"
          :class="wordLimits.presentYourCompany < 0 ? 'text-red-500' : 'text-gray-400'"
        >
          {{ wordLimits.presentYourCompany }}
        </div>
        <div
          v-if="wordLimits.presentYourCompany < 0 || wordLimits.presentYourCompany === 999"
          class="absolute bottom-1 left-2 text-sm text-red-500"
        >
          {{ wordLimits.presentYourCompany < 0 ? 'word limit exceeded' : 'Field is required' }}
        </div>
      </BaseSection>
      <BaseSection title="Describe the tasks that await the candidate" class="relative mb-4" border required>
        <BaseEditor
          name="your_responsibilities"
          editorStyle="height: 320px"
          v-model="descriptions.taskDescription"
          @change="event => handleWordCount(event, 'taskDescription')"
          :error="wordLimits.taskDescription < 0"
        />
        <div
          class="absolute bottom-2 right-2 text-sm"
          :class="wordLimits.taskDescription < 0 ? 'text-red-500' : 'text-gray-400'"
        >
          {{ wordLimits.taskDescription }}
        </div>
        <div
          v-if="wordLimits.taskDescription < 0 || wordLimits.taskDescription === 999"
          class="absolute bottom-1 left-2 text-sm text-red-500"
        >
          {{ wordLimits.taskDescription < 0 ? 'word limit exceeded' : 'Field is required' }}
        </div>
      </BaseSection>
      <BaseSection title="Describe what qualifications the candidate should have" class="relative mb-4" border required>
        <BaseEditor
          name="requiredQualification"
          editorStyle="height: 320px"
          pt:content="pb-6"
          v-model="descriptions.requiredQualification"
          @change="event => handleWordCount(event, 'requiredQualification')"
          :error="wordLimits.requiredQualification < 0"
        />
        <div
          class="absolute bottom-1 right-2 text-sm"
          :class="wordLimits.requiredQualification < 0 ? 'text-red-500' : 'text-gray-400'"
        >
          {{ wordLimits.requiredQualification }}
        </div>
        <div
          v-if="wordLimits.requiredQualification < 0 || wordLimits.requiredQualification === 999"
          class="absolute bottom-1 left-2 text-sm text-red-500"
        >
          {{ wordLimits.requiredQualification < 0 ? 'word limit exceeded' : 'Field is required' }}
        </div>
      </BaseSection>
      <BaseSection title="Describe what you offer the candidate" class="relative" border required>
        <BaseEditor
          name="employeeBenefits"
          editorStyle="height: 320px"
          v-model="descriptions.employeeBenefits"
          @change="event => handleWordCount(event, 'employeeBenefits')"
          :error="wordLimits.employeeBenefits < 0"
        />
        <div
          class="absolute bottom-2 right-2 text-sm"
          :class="wordLimits.employeeBenefits < 0 ? 'text-red-500' : 'text-gray-400'"
        >
          {{ wordLimits.employeeBenefits }}
        </div>
        <div
          v-if="wordLimits.employeeBenefits < 0 || wordLimits.employeeBenefits === 999"
          class="absolute bottom-1 left-2 text-sm text-red-500"
        >
          {{ wordLimits.employeeBenefits < 0 ? 'word limit exceeded' : 'Field is required' }}
        </div>
      </BaseSection>
      <div class="mt-8 flex justify-between">
        <BaseButton @click="save">Save</BaseButton>
        <BaseButton type="submit">Continue</BaseButton>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import useGraduationTypes from '~/composables/useGraduationTypes'
import useCareerStage from '~/composables/useCareerStage'
import useIndustryList from '~/composables/useIndustryList'
import useEmploymentTypes from '~/composables/useEmploymentTypes'
import useFieldsOfActivity from '~/composables/useFieldsOfActivity'
import type { JobAdDetail } from '~/ts/types/job.types'

const { graduationTypes: graduations } = useGraduationTypes()
const { careerStages } = useCareerStage()
const { industryList: industries } = useIndustryList()
const { showError } = useMetruToast()
const { employmentTypes } = useEmploymentTypes()
const { updateGeneralInformation, createGeneralInformation, getJobAdById } = useJobStore()
const { fieldsOfActivity } = useFieldsOfActivity()

const props = defineProps<{
  jobAdDetail: JobAdDetail['JobAd'][0]
  companyDetails: JobAdDetail['JobAd'][0]['companyProfile'][0]
}>()
const { query } = useRoute()

const descriptions = reactive({
  presentYourCompany: '',
  taskDescription: '',
  requiredQualification: '',
  employeeBenefits: '',
})

const wordLimits = reactive({
  presentYourCompany: 999,
  taskDescription: 999,
  requiredQualification: 999,
  employeeBenefits: 999,
})

const handleWordCount = (event: any, key: keyof typeof wordLimits) => {
  const wordCount = event.textValue.trim().length
  descriptions[key] = event.htmlValue
  wordLimits[key] = 999 - wordCount
}

const salaryTypes = [
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
]

const validationSchema = yup.object({
  jobTitle: yup.string().required('Job title is required'),
  graduationType: yup.string().required('Graduation is required'),
  salary: yup.string(),
  salaryType: yup.string(),
  careerStage: yup.string().required('Career stage is required'),
  position: yup.string().required('Position is required'),
  businessType: yup.array().min(1, 'Industry is required').required(),
  employmentType: yup.string().required('Employment type is required'),
  fieldOfActivity: yup.array().min(1, 'Field of activity is required').required(),
  jobLocation: yup.string().required('Location is required'),
})

const emit = defineEmits(['previous', 'next'])

const { setValues, values, validate } = useForm({
  validationSchema,
})

const save = async () => {
  await update()
  navigateTo('/recruiter/jobManagement')
}

const isDescriptionsInvalid = computed(() => {
  const values = Object.values(wordLimits)
  return values.some(val => val < 0 || val === 999)
})

const update = async () => {
  const res = await validate()
  if (!res.valid || isDescriptionsInvalid.value) {
    showError({ message: 'Please fill all the required fields' })
    throw new Error('validation error')
  }

  const formValues = toRaw(values)
  const payload = {
    ...formValues,
    companyId: query.companyId,
    bookingId: query.bookingId,
    presentYourCompany: descriptions.presentYourCompany,
    employeeBenefits: descriptions.employeeBenefits,
    taskDescription: descriptions.taskDescription,
    requiredQualification: descriptions.requiredQualification,
  }
  if (props.jobAdDetail) {
    await updateGeneralInformation(payload)
  } else {
    await createGeneralInformation(payload)
    await getJobAdById({
      companyId: query.companyId,
      bookingId: query.bookingId,
    })
  }
}

const handleSave = async () => {
  try {
    await update()
    emit('next')
    console.log('values', toRaw(values))
  } catch (e) {
    console.error(e)
  }
}

const stripHtmlTags = (htmlString: string) => {
  const regex = /(<([^>]+)>)/gi

  // Replace all occurrences of the matched pattern with an empty string.
  return htmlString.replace(regex, '')
}

const updateWordCounts = () => {
  const { presentYourCompany, requiredQualification, taskDescription, employeeBenefits } = props.jobAdDetail
  const companyDescription = stripHtmlTags(presentYourCompany)
  const _requiredQualification = stripHtmlTags(requiredQualification)
  const responsibilities = stripHtmlTags(taskDescription)
  const companyOfferings = stripHtmlTags(employeeBenefits)

  wordLimits.presentYourCompany = 999 - companyDescription.length
  wordLimits.requiredQualification = 999 - _requiredQualification.length
  wordLimits.taskDescription = 999 - responsibilities.length
  wordLimits.employeeBenefits = 999 - companyOfferings.length
}

onMounted(() => {
  const jobDetail = props.jobAdDetail
  if (jobDetail) {
    setValues({
      jobTitle: jobDetail.jobTitle,
      graduationType: jobDetail.graduationType,
      salary: jobDetail.salary,
      salaryType: jobDetail.salaryType,
      careerStage: jobDetail.careerStage,
      position: jobDetail.position,
      businessType: jobDetail.businessType,
      employmentType: jobDetail.employmentType,
      fieldOfActivity: jobDetail.fieldOfActivity,
      jobLocation: jobDetail.jobLocation,
    })
    descriptions.presentYourCompany = jobDetail.presentYourCompany
    descriptions.requiredQualification = jobDetail.requiredQualification
    descriptions.taskDescription = jobDetail.taskDescription
    descriptions.employeeBenefits = jobDetail.employeeBenefits
    updateWordCounts()
  }
})
</script>
