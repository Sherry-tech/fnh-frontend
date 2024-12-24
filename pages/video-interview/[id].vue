<template>
  <div v-auto-animate>
    <div v-if="loading" class="flex h-screen items-center justify-center">
      <BaseProgressSpinner />
    </div>
    <div v-else v-auto-animate class="h-full pb-6 2xl:container">
      <div class="flex w-full items-center justify-between p-6">
        <div class="min-h-24">
          <img v-if="companyLogo" class="aspect-square w-24 rounded-xl bg-primary-500" :src="companyLogo">
        </div>
        <BaseIcon v-show="route.name !== 'video-interview-id-onboarding'" class="cursor-pointer text-4xl prime-times" @click="handleAbort"/>
      </div>
      <NuxtPage v-if="!loading"/>
      <!-- <div class="dummy"/> -->
    </div>
    <VideoInterviewBrowserCompatibility ref="browserCompatPopup" :compatibleBrowserList="compatibleBrowserList" />
    <VideoInterviewRequestAttempt ref="requestAttempDialog" />
    <VideoInterviewAbortModal ref="abortModal" />
  </div>
</template>

<script setup lang="ts">
import VideoInterviewBrowserCompatibility from '~/components/VideoInterviewBrowserCompatibility.vue'
import VideoInterviewAbortModal from '~/components/VideoInterviewAbortModal.vue';
import type { CompatibleBrowserList } from '~/ts/types/general.types'

definePageMeta({
  layout: 'interview-layout',
})

const { t } = useI18n()

const { getJobcodeById, setNumberOfRestarts } =
  useJobcodeStore()
const { jobcodeData, inviteInfo } = storeToRefs(useJobcodeStore())
const { isRecruiter } = storeToRefs(useAuthStore())
const route = useRoute()
const currentRoute = useRoute('video-interview-id')
const router = useRouter()
const jobcodeId = currentRoute.params.id
const uniqueId = currentRoute.query.uniqueId as string
const compatibleBrowserList = ref<CompatibleBrowserList | undefined>()
const browserCompatPopup = ref<InstanceType<typeof VideoInterviewBrowserCompatibility>>()
const abortModal = ref<InstanceType<typeof VideoInterviewAbortModal>>()

const [loading, toggleLoading] = useToggle()
const { confirm } = useConfirm()

const companyLogo = computed(() => {
  if (!jobcodeData.value) return
  return jobcodeData.value.company[0].companyLogo
})

onMounted(async () => {
  toggleLoading(true)
  await getJobcodeById({ id: jobcodeId, uniqueId })
  // this.detectDocumentResize()
  await checkBrowserCompatibility()
  await checkRecruiter()
  await checkDisabledInterview()
  await checkExpiredInterview()
  await setNumberOfRestarts()
  if(currentRoute.name.includes('video-interview-id')) {
    router.push({
      name: 'video-interview-id-onboarding',
      params: { id: currentRoute.params.id },
    })
  }
  toggleLoading(false)
})

const handleAbort = () => {
  abortModal.value?.show()
}

const checkBrowserCompatibility = async () => {
  const browser = await isBrowserCompatible()
  compatibleBrowserList.value = browser.compatibleBrowserList
  if (!browser.isCompatible) {
    browserCompatPopup.value?.toggleShow()
  }
}

const checkRecruiter = async () => {
  if (isRecruiter.value) {
    const response = await confirm({
      type: 'info',
      title: 'Not allowed',
      message: 'As a recruiter, you cannot do the interview.',
      acceptOnly: true,
    })
    if (response.accepted) router.push('/')
  }
}

const checkDisabledInterview = async () => {
  if (!inviteInfo.value) return
  const invitedData = { ...inviteInfo.value, ...inviteInfo.value.candidateList }
  if (invitedData.recruiterCancelled || invitedData.candidateCancelled) {
    const response = await confirm({
      type: 'info',
      title: 'Interview Disabled',
      message: `This job interview was cancelled by ${invitedData.recruiterCancelled ? t('recruiter') : t('candidate')}`,
      acceptOnly: true,
    })
    if (response.accepted) router.push('/')
  }
}

const checkExpiredInterview = async () => {
  if (jobcodeData.value?.expired) {
    const response = await confirm({
      type: 'info',
      title: 'Interview Expired',
      message: 'The video interview isn’t available anymore.',
      acceptOnly: true,
    })
    if (response.accepted) router.push('/')
  }
}
</script>
