<template>
  <Loading v-if="loading && !disabled" />
  <div v-else>
    <div class="relative">
      <BaseAccordion v-model:value="openSections" multiple>
        <BaseAccordionPanel
          v-for="(item, indx) in items"
          :id="`jc-section-${indx}`"
          :key="indx.toString()"
          pt:root:class="mb-4"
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
              <span>{{ t(item.titleKey) }}</span>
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
                @save="saveWithoutLeaving"
              />
            </div>
          </BaseAccordionContent>
        </BaseAccordionPanel>
      </BaseAccordion>
      <div
        v-if="disabled"
        class="absolute inset-0 flex items-center justify-center rounded-lg bg-gray-500 bg-opacity-50"
      >
        <!-- The caption used to be baked into the PNG, so it could never be translated. -->
        <div class="flex flex-col items-center gap-6 text-white">
          <img src="/job/jobcode-deactivated-qr.png" alt="" />
          <p class="text-2xl font-bold">{{ t('jobManagement.JC.jobcodeDeactivated') }}</p>
        </div>
      </div>
    </div>
    <div class="mt-8 flex justify-between">
      <div class="flex gap-2">
        <BaseButton v-if="isConnected || jobAd" @click="emit('previous')">{{
          t('jobManagement.JC.previous')
        }}</BaseButton>
        <BaseButton v-else @click="navigateTo('/recruiter/jobManagement')">{{
          t('jobManagement.JC.cancel')
        }}</BaseButton>
      </div>
      <BaseButton v-if="isConnected || !isJCActive" @click="handlePreview">{{
        t('jobManagement.JC.preview')
      }}</BaseButton>
      <BaseButton v-else @click="saveJC">{{ t('jobManagement.JC.save') }}</BaseButton>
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
const router = useRouter()
const companyId = computed(() => String(route.query.companyId || ''))
const bookingId = computed(() => String(route.query.bookingId || ''))
const jobAd = computed(() => route.query.mainProduct === 'Job Advertisement')
// The payload is assembled in the store now, so this only needs what the buttons themselves read.
const { getJobCodeByBookingId, upsertJobcode } = useJobcodeStore()
const { isJCPro, jobcodeDataByBookingId, jobCodeQuestions, isMissingQuestionVideos } = storeToRefs(useJobcodeStore())
const { t } = useI18n()
const { showSuccess, showError, showWarning } = useMetruToast()
const { confirm } = useConfirm()
const loading = ref<boolean>(false)
const isSaving = ref<boolean>(false)
const jobcodeDetail = computed(() =>
  jobcodeDataByBookingId.value.length ? jobcodeDataByBookingId.value[0] : undefined,
)

onMounted(async () => {
  if (props.isConnected) {
    await getJobCodeByBookingId(bookingId.value)
  }
  if (jobcodeDataByBookingId.value[0]?.activ) {
    const response = await confirm({
      title: t('global.toasts.information'),
      message: t('jobManagement.JC.updateWarning'),
    })
    if (response.rejected) router.push('/recruiter/jobManagement')
  }
})

let _validateQuestions: Function
let infoValidation: Function
let _validateField: Function

/** Indices into `items` — the accordion panel values are these, stringified. */
const SECTION = {
  generalInformation: 0,
  interviewSettings: 1,
  questions: 2,
  results: 3,
} as const

const openSections = ref<string[]>([])

/**
 * Expands the accordion panels holding the invalid fields (keeping whatever the recruiter already
 * had open) and scrolls to the topmost one, so a validation error is never hidden behind a
 * collapsed section.
 */
const revealSections = async (sections: number[]) => {
  if (!sections.length) return
  const values = sections.map(String)
  openSections.value = [...new Set([...openSections.value, ...values])]
  await nextTick()
  document.getElementById(`jc-section-${Math.min(...sections)}`)?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })
}

/** Shared by every write path so Preview, Save and the questions panel cannot drift apart. */
const validateJC = async () => {
  const info = await infoValidation()
  const validateQues = await _validateQuestions()
  const fieldValid = _validateField ? (await _validateField()).valid : true

  // Collect every failing section instead of bailing on the first one, otherwise the recruiter
  // fixes one error only to be told about the next.
  const invalidSections: number[] = []
  if (!info.valid) invalidSections.push(SECTION.generalInformation)
  if (!validateQues) invalidSections.push(SECTION.questions)
  if (!fieldValid) invalidSections.push(SECTION.results)

  if (invalidSections.length) {
    await revealSections(invalidSections)
    showError({
      message: t('jobManagement.JC.correctErrorsIn', {
        sections: invalidSections.map(i => t(items[i].titleKey)).join(', '),
      }),
    })
    return false
  }
  if (isJCPro.value || route.query.precire === 'true') {
    if (jobCodeQuestions.value.length < 7) {
      await revealSections([SECTION.questions])
      showError({ message: t('jobManagement.JC.minQuestions') })
      return false
    }
  }
  // A merged-video interview has nothing to merge unless every question carries a video, so block
  // the write instead of letting the recruiter publish a jobcode the merge step will choke on.
  // The predicate lives in the store so Publish (RecruiterJCPreview) tests the identical condition.
  if (isMissingQuestionVideos.value) {
    await revealSections([SECTION.questions])
    showWarning({ message: t('jobManagement.JC.addVideoQuestions') })
    return false
  }
  return true
}

const handlePreview = async () => {
  try {
    if (props.disabled) {
      emit('next')
      return
    }
    if (!(await validateJC())) return
    await upsertJC()
    emit('next')
  } catch (e) {
    console.error(e)
  }
}

/**
 * Same write as Save, but keeps the recruiter on the editor — lets them persist question edits
 * without being forced through the preview step first.
 */
const saveWithoutLeaving = async () => {
  if (props.disabled || isSaving.value) return
  try {
    isSaving.value = true
    if (!(await validateJC())) return
    await upsertJC()
    showSuccess({ message: t('jobManagement.JC.savedSuccessfully') })
  } catch (e) {
    console.error(e)
  } finally {
    isSaving.value = false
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
    if (!(await validateJC())) return
    await upsertJC()
    showSuccess({ message: t('jobManagement.JC.savedSuccessfully') })
    navigateTo('/recruiter/jobManagement')
  } catch (e) {
    console.error(e)
  }
}

const upsertJC = () => upsertJobcode({ bookingId: bookingId.value, companyId: companyId.value })

const items = [
  {
    icon: 'pi-info-circle',
    titleKey: 'jobManagement.JC.generalInformation',
    content: RecruiterJCGeneralInformation,
  },
  {
    icon: 'pi-cog',
    titleKey: 'jobManagement.JC.interviewSettings',
    content: RecruiterJCSettings,
  },
  {
    icon: 'pi-question-circle',
    titleKey: 'jobManagement.JC.questionsTitle',
    content: RecruiterJCQuestions,
  },
  {
    icon: 'pi-chart-bar',
    titleKey: 'jobManagement.JC.results',
    content: RecruiterJCResults,
  },
]
</script>
