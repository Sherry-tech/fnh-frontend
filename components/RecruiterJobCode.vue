<template>
  <Loading v-if="loading && !disabled" />
  <div v-else>
    <div class="relative">
      <BaseAccordion multiple>
        <BaseAccordionPanel
          pt:root:class="mb-4"
          v-for="(item, indx) in items"
          :key="indx.toString()"
          :value="indx.toString()"
        >
          <BaseAccordionHeader
            pt:toggleicon:class="text-white text-base w-6 min-w-6"
            :pt:root="
              ({ context }: AccordionHeaderPassThroughMethodOptions) => ({
                class: ['text-xl font-normal text-white bg-secondary-500 rounded-lg'],
              })
            "
          >
            <div class="flex items-center gap-3">
              <i :class="`pi ${item.icon}`"></i>
              <span>{{ item.title }}</span>
            </div>
          </BaseAccordionHeader>
          <BaseAccordionContent pt:content:class="bg-white rounded-b-lg">
            <div class="p-4">
              <template v-if="typeof item.content === 'string'">
                {{ item.content }}
              </template>
              <component
                v-else
                :is="item.content"
                :jobcodeDetail="jobcodeDetail"
                @validateQuestions="getQuestionValidation"
                @validateInfo="getInfoValidation"
                @validateField="getFieldValidation"
              />
            </div>
          </BaseAccordionContent>
        </BaseAccordionPanel>
      </BaseAccordion>
      <div
        v-if="disabled"
        class="absolute inset-0 flex items-center justify-center rounded-lg bg-gray-500 bg-opacity-50"
      >
        <img src="/job/jobcode-deactivated.png" alt="disabled image" />
      </div>
    </div>
    <div class="mt-8 flex justify-between">
      <div class="flex gap-2">
        <BaseButton v-if="isConnected || jobAd" @click="emit('previous')">Previous</BaseButton>
        <BaseButton v-else @click="navigateTo('/recruiter/jobManagement')">Cancel</BaseButton>
      </div>
      <BaseButton v-if="isConnected || !isJCActive" @click="handlePreview">Preview</BaseButton>
      <BaseButton v-else @click="saveJC">Save</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AccordionHeaderPassThroughMethodOptions } from 'primevue/accordionheader'
import RecruiterJCGeneralInformation from './RecruiterJCGeneralInformation.vue'
import RecruiterJCSettings from './RecruiterJCSettings.vue'
import RecruiterJCQuestions from './RecruiterJCQuestions.vue'
import RecruiterJCResults from './RecruiterJCResults.vue'

const props = defineProps<{
  disabled?: boolean
  isConnected: boolean
}>()

const route = useRoute('recruiter-jobEdit')
const { recruiterInfo } = useRecruiterStore()
const router = useRouter()
const companyId = computed(() => String(route.query.companyId || ''))
const bookingId = computed(() => String(route.query.bookingId || ''))
const jobAd = computed(() => route.query.mainProduct === 'Job Advertisement')
const { updateJC, createJC, getJobCodeByBookingId } = useJobcodeStore()
const { isJCPro } = storeToRefs(useJobcodeStore())
const { showSuccess, showError } = useMetruToast()
const {
  jobcodeDataByBookingId,
  jobCodeQuestions,
  transcriptionLanguage,
  mergeType,
  jobcodeGeneralInfo,
  jobcodeSettings,
  aiAnalysisFieldOfActivity,
} = storeToRefs(useJobcodeStore())
const { confirm } = useConfirm()
const loading = ref<boolean>(false)
const jobcodeDetail = computed(() =>
  jobcodeDataByBookingId.value.length ? jobcodeDataByBookingId.value[0] : undefined,
)

onMounted(async () => {
  if (props.isConnected) {
    await getJobCodeByBookingId(bookingId.value)
  }
  if (jobcodeDataByBookingId.value[0]?.activ) {
    const response = await confirm({
      title: 'Information',
      message:
        'Please consider the EU-non-discrimination regulations or your local regulations. Jobcode updates will have an impact on candidates who have already begun the interview process. Are you sure you want to continue?',
    })
    if (response.rejected) router.push('/recruiter/jobManagement')
  }
})

let _validateQuestions: Function
let infoValidation: Function
let _validateField: Function

const handlePreview = async () => {
  try {
    if (props.disabled) {
      emit('next')
      return
    }
    const info = await infoValidation()
    const validateQues = await _validateQuestions()
    if (_validateField) {
      console.log('check', _validateField)
      const field = await _validateField()
      console.log('field: ', field)
      if (!field.valid) {
        showError({ message: 'Please correct errors' })
        return
      }
    }
    if (!info.valid || !validateQues) {
      showError({ message: 'Please correct errors' })
      return
    }
    if (isJCPro.value || route.query.precire === 'true') {
      if (jobCodeQuestions.value.length < 7) {
        showError({ message: 'Please add atleast 7 questions to proceed' })
        return
      }
    }
    console.log('HEEEE')
    await upsertJC()
    getJobCodeByBookingId(bookingId.value)
    emit('next')
  } catch (e) {
    console.error(e)
  }
}

const getQuestionValidation = (validate: Function) => {
  _validateQuestions = validate
}
const getFieldValidation = (validate: Function) => {
  _validateField = validate
}
const getInfoValidation = (validateInfo: Function) => {
  infoValidation = validateInfo
}
const isJCActive = computed(() => {
  return jobcodeDataByBookingId.value![0]?.activ
})
const emit = defineEmits(['previous', 'next'])

const saveJC = async () => {
  try {
    if (props.disabled) {
      navigateTo('/recruiter/jobManagement')
      return
    }
    const info = await infoValidation()
    const validateQues = await _validateQuestions()
    if (_validateField) {
      const field = await _validateField()
      if (!field.valid) {
        showError({ message: 'Please correct errors' })
        return
      }
    }
    if (!info.valid || !validateQues) {
      showError({ message: 'Please correct errors' })
      return
    }
    if (isJCPro.value || route.query.precire === 'true') {
      if (jobCodeQuestions.value.length < 7) {
        showError({ message: 'Please add atleast 7 questions to proceed' })
        return
      }
    }
    await upsertJC()
    showSuccess({ message: 'Jobcode saved successfully' })
    navigateTo('/recruiter/jobManagement')
  } catch (e) {
    console.error(e)
  }
}

const upsertJC = async () => {
  console.log('upsertJC called')
  const JC = jobcodeDataByBookingId.value[0]
  const payload: any = {
    jobcode_title: jobcodeGeneralInfo.value.jobcodeTitle,
    questions: jobCodeQuestions.value,
    aiFieldOfActivity: aiAnalysisFieldOfActivity.value,
    selectedLanguage: transcriptionLanguage.value,
    mergingOption: mergeType.value,
    onBoardingTitle: jobcodeGeneralInfo.value.onboardingTitle,
    onBoardingDescription: jobcodeGeneralInfo.value.description,
    companyId: companyId.value,
    bookingId: bookingId.value,
    jobCodeDepartment: jobcodeSettings.value.departments,
    createdBy: recruiterInfo?.email,
    allowAttempts: jobcodeSettings.value.attempts,
    precirePriority: ['positive', 'reliable', 'supportive'],
    completeIL: true,
    continueIL: jobcodeSettings.value.continueInterview,
    uploadIL: jobcodeSettings.value.upload,
    requestAttemptManual: jobcodeSettings.value.requestAttemptManual,
    requestAttemptQty: jobcodeSettings.value.additionalRequest,
    webexRooms: [{}],
  }
  if (JC?._id?.$oid) {
    ;(payload.id = jobcodeDataByBookingId.value![0]._id.$oid), await updateJC(payload)
  } else {
    await createJC(payload)
    await getJobCodeByBookingId(route.query.bookingId as string)
  }
}

const items = [
  {
    icon: 'pi-info-circle',
    title: 'General information',
    content: RecruiterJCGeneralInformation,
  },
  {
    icon: 'pi-cog',
    title: 'Interview Settings',
    content: RecruiterJCSettings,
  },
  {
    icon: 'pi-question-circle',
    title: 'Questions',
    content: RecruiterJCQuestions,
  },
  {
    icon: 'pi-chart-bar',
    title: 'Results',
    content: RecruiterJCResults,
  },
]
</script>
