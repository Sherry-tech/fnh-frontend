<template>
  <div>
    <div v-if="!showQR" class="w-full">
      <h1 class="text-2xl font-bold">{{ $t('jobManagement.JC.previewJobcode') }}</h1>
      <p class="text-gray-500">{{ $t('jobManagement.JC.checkInfo') }}</p>

      <div class="mt-6">
        <div class="rounded-lg bg-white p-6 shadow">
          <h2 class="text-lg font-semibold">{{ $t('jobManagement.JC.jobcodeTitle') }}</h2>
          <p class="mt-2 text-gray-600">{{ jobcodeGeneralInfo.jobcodeTitle }}</p>
        </div>

        <div class="mt-6 rounded-lg bg-white p-6 shadow">
          <h2 class="text-lg font-semibold">{{ $t('jobManagement.JC.jobcodeQuestions') }}</h2>
          <ul class="mt-4 space-y-4">
            <li
              v-for="(question, index) in jobCodeQuestions"
              :key="index"
              class="flex items-center justify-between border-t pt-4"
            >
              <div class="flex items-center">
                <span class="font-semibold">{{ $t('jobManagement.JC.question') }} {{ index + 1 }}</span>
                <p class="ml-4 text-gray-600">{{ question.question_text }}</p>
              </div>
              <BaseIcon v-if="question.video_path" class="prime prime-play" @click="playVideo(question.video_path)" />
            </li>
          </ul>
        </div>
      </div>

      <BaseDialog
        v-model:visible="showVideoPlayer"
        :title="$t('jobManagement.JC.previewVideo')"
        @close="closeVideoPlayer"
      >
        <div class="h-[500px]">
          <BaseVideoPlayer :video-url="selectedVideoUrl" />
        </div>
      </BaseDialog>
    </div>
    <div v-else>
      <h1 class="text-2xl font-bold">{{ $t('jobManagement.JC.shareJobcode') }}</h1>
      <p class="text-gray-500">{{ $t('jobManagement.JC.downloadQR') }}</p>

      <div class="flex flex-col items-center gap-4 p-4">
        <div class="flex w-full flex-row items-center gap-6 rounded bg-gray-100 p-4">
          <div class="relative" @mouseenter="showDownload = true" @mouseleave="showDownload = false">
            <div class="absolute z-10 hidden h-full w-full backdrop-blur-sm" :class="{ '!block': showDownload }">
              <div class="flex h-full items-center justify-evenly">
                <a target="_blank" :href="selectedJC?.qr_code"
                  ><BaseIcon class="cursor-pointer text-4xl text-primary-500 prime-download"
                /></a>
              </div>
            </div>
            <BaseQRCode :url="selectedJC?.qr_code" />
          </div>
          <div class="flex flex-1 flex-col gap-2">
            <div>
              <span class="font-bold">{{ $t('jobManagement.JC.jobcodeId') }}</span>
              <span class="ml-2">{{ selectedJC._id.$oid }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-bold">{{ $t('jobManagement.JC.jobcodeLink') }}</span>
              <BaseInput name="link" type="text" v-model="selectedJobCodeLink" readonly class="flex-1" />
              <BaseIcon class="cursor-pointer text-xl prime-copy" @click="copyJobCodeLink" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-8 flex justify-between">
      <div class="flex gap-2">
        <BaseButton @click="showQR ? navigateTo('/recruiter/jobManagement') : emit('previous')">{{
          showQR ? $t('jobManagement.JC.back') : $t('jobManagement.JC.previous')
        }}</BaseButton>
      </div>
      <BaseButton @click="publish">{{
        showQR ? $t('jobManagement.JC.finish') : $t('jobManagement.JC.publish')
      }}</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useJobcodeStore } from '~/stores/jobcodeStore'

const jobcodeStore = useJobcodeStore()
const { jobcodePublish } = jobcodeStore
const { jobcodeDataByBookingId, jobCodeQuestions, jobcodeGeneralInfo, isMissingQuestionVideos } =
  storeToRefs(jobcodeStore)
const selectedJC = computed(() => {
  return jobcodeDataByBookingId.value[0]
})
const route = useRoute()
const companyId = computed(() => String(route.query.companyId || ''))
const bookingId = computed(() => String(route.query.bookingId || ''))
const showVideoPlayer = ref(false)
const showQR = ref(false)
const { t } = useI18n()

watch(showQR, newVal => {
  if (newVal) selectedJobCodeLink.value = `${window.location.origin}/job-interview/${selectedJC.value._id.$oid}`
})
const showDownload = ref<boolean>(false)
const selectedJobCodeLink = ref('')

const selectedVideoUrl = ref('')
const { showSuccess, showInfo, showWarning } = useMetruToast()
const emit = defineEmits(['previous', 'next'])

function copyJobCodeLink() {
  navigator.clipboard.writeText(selectedJobCodeLink.value)
  showInfo({ message: t('jobManagement.linkCopied') })
}
const publish = async () => {
  if (showQR.value) {
    navigateTo('/recruiter/jobManagement')
    return
  }
  // Publishing is a write path of its own — it does not go through the editor's `validateJC()`, so
  // a jobcode that was saved before a question video was removed (or one that arrived here from a
  // clone) could still go live and break every candidate's merged interview. The questions live on
  // the previous step, so send the recruiter back there rather than warning into a dead end.
  if (isMissingQuestionVideos.value) {
    showWarning({ message: t('jobManagement.JC.addVideoQuestions') })
    emit('previous')
    return
  }
  const JC = jobcodeDataByBookingId.value[0]
  try {
    await jobcodePublish({
      id: JC._id.$oid,
      companyId: companyId.value,
      bookingId: bookingId.value,
      createdBy: JC.RecruiterInfo[0].recInfo[0].recruiterEmail,
    })
    showSuccess({ message: t('jobManagement.JC.publishSuccess') })
    showQR.value = true
  } catch (e) {
    console.error(e)
  }
}

const playVideo = (videoUrl: string) => {
  console.log('video', videoUrl)
  selectedVideoUrl.value = videoUrl
  showVideoPlayer.value = true
}

const closeVideoPlayer = () => {
  showVideoPlayer.value = false
  selectedVideoUrl.value = ''
}
</script>
