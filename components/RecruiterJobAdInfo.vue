<template>
  <form @submit.prevent="handleSave">
    <div>
      <BaseSection :title="t('jobManagement.JAInfo.generalInformation')" class="mb-4" border>
        <div class="grid grid-cols-2 gap-x-8 gap-y-4">
          <BaseInput
            type="text"
            :label="t('jobManagement.JAInfo.jobTitle')"
            name="jobTitle"
            :placeholder="t('jobManagement.JAInfo.jobTitlePlaceholder')"
            required
          />
          <BaseSelect
            :label="t('jobManagement.JAInfo.graduation')"
            name="graduationType"
            :options="graduations"
            required
            option-value="value"
          />
          <div class="flex items-start gap-4">
            <BaseInput
              :label="t('jobManagement.JAInfo.salary')"
              name="salary"
              :placeholder="t('jobManagement.JAInfo.salaryPlaceholder')"
              type="text"
            />
            <div class="mt-9 w-full">
              <BaseSelect name="salaryType" :options="salaryTypes" option-value="value" />
            </div>
          </div>
          <BaseSelect
            :label="t('jobManagement.JAInfo.careerStage')"
            name="careerStage"
            :options="careerStages"
            required
            option-value="value"
          />
          <BaseSelect
            :label="t('jobManagement.JAInfo.position')"
            name="position"
            :options="positionLevels"
            required
            option-value="value"
          />
          <BaseMultiSelect
            :label="t('jobManagement.JAInfo.industry')"
            name="businessType"
            :selectionLimit="3"
            :options="industries"
            :showToggleAll="false"
            display="chip"
            required
            option-value="value"
          />
          <BaseSelect
            :label="t('jobManagement.JAInfo.employmentType')"
            name="employmentType"
            :options="employmentTypes"
            required
            option-value="value"
          />
          <BaseMultiSelect
            :label="t('jobManagement.JAInfo.fieldOfActivity')"
            name="fieldOfActivity"
            :selectionLimit="3"
            display="chip"
            :showToggleAll="false"
            :options="fieldsOfActivity"
            required
            multiple
            option-value="value"
          />
          <BaseInput
            type="text"
            :label="t('jobManagement.JAInfo.location')"
            name="jobLocation"
            :placeholder="t('jobManagement.JAInfo.locationPlaceholder')"
            required
          />
        </div>
      </BaseSection>
      <BaseSection :title="t('jobManagement.JAInfo.presentCompany')" class="relative mb-4" border required>
        <BaseEditor
          name="presentYourCompany"
          ref="editor"
          editorStyle="height: 320px"
          v-model="descriptions.presentYourCompany"
          @change="(event: any) => handleWordCount(event, 'presentYourCompany')"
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
          {{
            wordLimits.presentYourCompany < 0
              ? t('jobManagement.JAInfo.wordLimitExceeded')
              : t('jobManagement.JAInfo.fieldRequired')
          }}
        </div>
      </BaseSection>
      <BaseSection :title="t('jobManagement.JAInfo.describeTasks')" class="relative mb-4" border required>
        <BaseEditor
          name="your_responsibilities"
          editorStyle="height: 320px"
          v-model="descriptions.taskDescription"
          @change="(event: any) => handleWordCount(event, 'taskDescription')"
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
          {{
            wordLimits.taskDescription < 0
              ? t('jobManagement.JAInfo.wordLimitExceeded')
              : t('jobManagement.JAInfo.fieldRequired')
          }}
        </div>
      </BaseSection>
      <BaseSection :title="t('jobManagement.JAInfo.describeQualifications')" class="relative mb-4" border required>
        <BaseEditor
          name="requiredQualification"
          editorStyle="height: 320px"
          pt:content="pb-6"
          v-model="descriptions.requiredQualification"
          @change="(event: any) => handleWordCount(event, 'requiredQualification')"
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
          {{
            wordLimits.requiredQualification < 0
              ? t('jobManagement.JAInfo.wordLimitExceeded')
              : t('jobManagement.JAInfo.fieldRequired')
          }}
        </div>
      </BaseSection>
      <BaseSection :title="t('jobManagement.JAInfo.describeOffer')" class="relative" border required>
        <BaseEditor
          name="employeeBenefits"
          editorStyle="height: 320px"
          v-model="descriptions.employeeBenefits"
          @change="(event: any) => handleWordCount(event, 'employeeBenefits')"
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
          {{
            wordLimits.employeeBenefits < 0
              ? t('jobManagement.JAInfo.wordLimitExceeded')
              : t('jobManagement.JAInfo.fieldRequired')
          }}
        </div>
      </BaseSection>
      <div class="mt-8 flex justify-between">
        <BaseButton @click="save">{{ t('jobManagement.JAInfo.save') }}</BaseButton>
        <BaseButton type="submit">{{ t('jobManagement.JAInfo.continue') }}</BaseButton>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'
import { useI18n } from 'vue-i18n'
import * as yup from 'yup'
import useGraduationTypes from '~/composables/useGraduationTypes'
import useCareerStage from '~/composables/useCareerStage'
import useIndustryList from '~/composables/useIndustryList'
import useEmploymentTypes from '~/composables/useEmploymentTypes'
import useFieldsOfActivity from '~/composables/useFieldsOfActivity'
import type { JobAdDetail } from '~/ts/types/job.types'

const { t } = useI18n({
  useScope: 'local',
})
const { graduationTypes: graduations } = useGraduationTypes()
const { positionLevels } = usePositionLevels()
const { careerStages } = useCareerStage()
const { industryList: industries } = useIndustryList()
const { showError } = useMetruToast()
const {
  bookingId: aiBookingId,
  jobDescription,
  jobTitle,
  position: aiPosition,
  employmentType: aiEmploymentType,
  location: aiLocation,
  graduation: aiGraduation,
  fieldOfActivity: aiFieldOfActivity,
  careerStage: aiCareerStage,
  industry: aiIndustry,
} = useGenAIStore()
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

interface JobDetails {
  responsibilities: string
  requirements: string
}

const parseJobContent = (text: string): JobDetails | null => {
  // Match section headers only — keyword must be followed by an optional closing **
  // and then a colon, e.g. "Responsibilities:", "**Responsibilities:**"
  // This prevents false splits on inline uses like "…to refine project requirements."
  const respRegex = /(?:\*{0,2})responsibilities(?:\*{0,2})\s*:/i
  const nextSectionRegex = /(?:\*{0,2})(?:qualification[s]?|requirement[s]?)(?:\*{0,2})\s*:/i

  let respMatch = respRegex.exec(text)
  // Fallback: no colon — still find the header, but use strict colon-based split for the second section
  if (!respMatch) {
    respMatch = /responsibilities/i.exec(text)
    if (!respMatch) return null
  }

  // Search for the next section header ONLY in the text AFTER responsibilities
  const textAfterResp = text.slice(respMatch.index + respMatch[0].length)
  const nextMatch = nextSectionRegex.exec(textAfterResp)

  if (!nextMatch) return null

  // Calculate the absolute index of the second header in the original string
  const nextSectionAbsoluteIndex = respMatch.index + respMatch[0].length + nextMatch.index

  return {
    // Everything from 'Responsibilities' header up to the start of the next header
    responsibilities: text.slice(respMatch.index, nextSectionAbsoluteIndex).trim(),

    // Everything from the next header to the end
    requirements: text.slice(nextSectionAbsoluteIndex).trim(),
  }
}

const salaryTypes = computed(() => [
  { label: t('jobManagement.JAInfo.month'), value: 'month' },
  { label: t('jobManagement.JAInfo.year'), value: 'year' },
])

const validationSchema = yup.object({
  jobTitle: yup.string().required(t('jobManagement.JAInfo.validation.jobTitle')),
  graduationType: yup.string().required(t('jobManagement.JAInfo.validation.graduation')),
  salary: yup.string(),
  salaryType: yup.string(),
  careerStage: yup.string().required(t('jobManagement.JAInfo.validation.careerStage')),
  position: yup.string().required(t('jobManagement.JAInfo.validation.position')),
  businessType: yup.array().min(1, t('jobManagement.JAInfo.validation.industry')).required(),
  employmentType: yup.string().required(t('jobManagement.JAInfo.validation.employmentType')),
  fieldOfActivity: yup.array().min(1, t('jobManagement.JAInfo.validation.fieldOfActivity')).required(),
  jobLocation: yup.string().required(t('jobManagement.JAInfo.validation.location')),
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
    showError({ message: t('jobManagement.JAInfo.validationError') })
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
  }
  // Refetch after an update too: this form re-seeds from `jobAdDetail` when the recruiter steps
  // back to it, and a stale copy would show the pre-save values instead of what was just saved.
  await getJobAdById({
    companyId: query.companyId,
    bookingId: query.bookingId,
  })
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

const updateWordCounts = (genDescriptions: boolean = false) => {
  if (genDescriptions) {
    wordLimits.requiredQualification = 999 - stripHtmlTags(descriptions.requiredQualification).length
    wordLimits.taskDescription = 999 - stripHtmlTags(descriptions.taskDescription).length
    return
  }
  if (props.jobAdDetail === undefined) return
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

/** A saved value wins; a blank one falls back to what the recruiter entered in the AI wizard. */
function savedOrAI<T>(saved: T, ai: T | undefined): T {
  const isBlank = Array.isArray(saved) ? !saved.length : !saved
  return isBlank && ai !== undefined ? ai : saved
}

onMounted(() => {
  const jobDetail = props.jobAdDetail
  // genAIStore is persisted, so only trust its wizard details on the booking they were entered
  // for — an abandoned wizard run must not leak into some other ad.
  const isAIBooking = !!aiBookingId && aiBookingId === String(query.bookingId)
  // The wizard and this form share the same option composables, so the stored `value`s map
  // directly; the two multi-selects just need the single value wrapped in an array.
  const aiValues = isAIBooking
    ? {
        jobTitle,
        position: aiPosition,
        employmentType: aiEmploymentType,
        jobLocation: aiLocation,
        graduationType: aiGraduation,
        careerStage: aiCareerStage,
        fieldOfActivity: aiFieldOfActivity ? [aiFieldOfActivity] : [],
        businessType: aiIndustry ? [aiIndustry] : [],
      }
    : undefined

  if (jobDetail) {
    // On a JA+ booking the ad usually exists before this form was ever saved: creating the
    // booking's jobcode — which the AI wizard does — makes the backend insert a JobAd holding only
    // the jobcode title (jobcodeservices `JobCodeController.swift` insert :216-238, update
    // :1584-1606). So whatever the saved ad leaves blank is filled from the wizard.
    setValues({
      jobTitle: savedOrAI(jobDetail.jobTitle, aiValues?.jobTitle),
      graduationType: savedOrAI(jobDetail.graduationType, aiValues?.graduationType),
      salary: jobDetail.salary,
      salaryType: jobDetail.salaryType,
      careerStage: savedOrAI(jobDetail.careerStage, aiValues?.careerStage),
      position: savedOrAI(jobDetail.position, aiValues?.position),
      businessType: savedOrAI(jobDetail.businessType, aiValues?.businessType),
      employmentType: savedOrAI(jobDetail.employmentType, aiValues?.employmentType),
      fieldOfActivity: savedOrAI(jobDetail.fieldOfActivity, aiValues?.fieldOfActivity),
      jobLocation: savedOrAI(jobDetail.jobLocation, aiValues?.jobLocation),
    })
    // Ads created through the AI wizard were saved as plain text with `- ` bullets; give
    // Quill real markup or it collapses them into one run-on paragraph on first edit.
    descriptions.presentYourCompany = ensureRichText(jobDetail.presentYourCompany)
    descriptions.requiredQualification = ensureRichText(jobDetail.requiredQualification)
    descriptions.taskDescription = ensureRichText(jobDetail.taskDescription)
    descriptions.employeeBenefits = ensureRichText(jobDetail.employeeBenefits)
    updateWordCounts()
  } else if (aiValues) {
    // New JA created via the AI wizard: pre-fill with the details entered to generate the description.
    setValues(aiValues)
  }

  // Seed the responsibilities/qualifications from the AI description only while the ad has none
  // saved — once written, they must not be clobbered by re-parsing wizard text still in genAIStore.
  const hasSavedDescriptions = [jobDetail?.taskDescription, jobDetail?.requiredQualification].some(html =>
    stripHtmlTags(html ?? '').trim(),
  )
  if (isAIBooking && jobDescription && !hasSavedDescriptions) {
    const parsedDetails = parseJobContent(jobDescription)
    console.log('parsedDetails: ', parsedDetails)
    if (Object.keys(parsedDetails || {}).length > 0) {
      descriptions.taskDescription = ensureRichText(parsedDetails?.responsibilities)
      descriptions.requiredQualification = ensureRichText(parsedDetails?.requirements)
      updateWordCounts(true)
    }
  }
})
</script>
