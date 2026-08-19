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
const router = useRouter()
const companyId = computed(() => String(route.query.companyId || ''))
const bookingId = computed(() => String(route.query.bookingId || ''))
const jobAd = computed(() => route.query.mainProduct === 'Job Advertisement')
// The payload is assembled in the store now, so this only needs what the buttons themselves read.
const { getJobCodeByBookingId, upsertJobcode } = useJobcodeStore()
const { isJCPro, jobcodeDataByBookingId, jobCodeQuestions } = storeToRefs(useJobcodeStore())
const { showSuccess, showError } = useMetruToast()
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

/** Shared by every write path so Preview, Save and the questions panel cannot drift apart. */
const validateJC = async () => {
  const info = await infoValidation()
  const validateQues = await _validateQuestions()
  if (_validateField) {
    const field = await _validateField()
    if (!field.valid) {
      showError({ message: 'Please correct errors' })
      return false
    }
  }
  if (!info.valid || !validateQues) {
    showError({ message: 'Please correct errors' })
    return false
  }
  if (isJCPro.value || route.query.precire === 'true') {
    if (jobCodeQuestions.value.length < 7) {
      showError({ message: 'Minimum 7 questions are required to generate an accurate AI analysis.' })
      return false
    }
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
    showSuccess({ message: 'Jobcode saved successfully' })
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
    showSuccess({ message: 'Jobcode saved successfully' })
    navigateTo('/recruiter/jobManagement')
  } catch (e) {
    console.error(e)
  }
}

const upsertJC = () => upsertJobcode({ bookingId: bookingId.value, companyId: companyId.value })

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
