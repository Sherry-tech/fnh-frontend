<template>
  <BaseCard pt:body="p-0">
    <template #content>
      <div v-if="!closeupData && !answerUploading" class="relative flex items-center justify-between">
        <BaseProgressSpinner />
      </div>
      <div v-if="closeupData && !answerUploading" class="relative flex items-center justify-center">
        <BaseIcon
          class="absolute right-2 top-2 z-50 cursor-pointer text-4xl text-red-500 prime-times"
          @click="cancel"
        />
        <div :class="{ 'relative aspect-[9/16] h-svh max-h-[1024px]': isNotCoverLetter }">
          <MediaRecorder ref="recorder" :portrait="isNotCoverLetter">
            <div v-if="!teleprompterStarted" class="absolute top-0 z-10 h-full w-full">
              <div class="teleprompter-text-size teleprompter-animation h-full px-4 text-center text-white">
                <p>
                  {{ $t('Please set up a convenient teleprompter speed') }}
                </p>
                <br />
                <p>
                  {{ teleprompterScript }}
                </p>
              </div>

              <div class="absolute bottom-0 w-full p-6">
                <div class="grid grid-cols-2 gap-40" :class="{ '!grid-cols-1 !gap-4': isNotCoverLetter }">
                  <div class="flex items-center justify-start gap-2" :class="{ 'justify-center': isNotCoverLetter }">
                    <BaseIcon class="text-4xl text-white ph-speedometer" />
                    <BaseSlider
                      v-model="teleprompterSpeed"
                      class="flex-1"
                      :min="1"
                      :max="120"
                      :step="1"
                      @slideend="updateTeleprompterSpeed"
                    />
                  </div>
                  <div class="flex items-center justify-start gap-2" :class="{ 'justify-center': isNotCoverLetter }">
                    <BaseIcon class="text-4xl text-white ph-text-t" />
                    <BaseSlider
                      v-model="teleprompterFontSize"
                      class="flex-1"
                      :min="1"
                      :max="120"
                      :step="1"
                      @slideend="updateTeleprompterFontSize"
                    />
                  </div>
                </div>
                <BaseButton class="mx-auto mt-4 block" @click="start">{{ $t('Continue') }}</BaseButton>
              </div>
            </div>

            <div
              v-if="questionTimer.isRunning.value || answerTimer.isRunning.value"
              class="absolute top-0 z-10 h-full w-full"
            >
              <div
                v-if="questionTimer.isRunning.value"
                class="absolute top-0 z-10 flex h-full w-full items-center justify-center"
              >
                <img src="/images/face-cutout-camera.png" class="aspect-auto h-2/3" />
              </div>
              <div
                class="relative mx-auto h-8 w-40 rounded-b-lg bg-surface-800 text-center text-xl font-semibold text-white"
              >
                <div v-if="recorder?.isRecording" class="absolute left-4 top-2 h-4 w-4 rounded-full bg-red-600">
                  <div class="absolute left-0 top-0 h-4 w-4 animate-ping rounded-full bg-red-600" />
                </div>
                <p v-if="!recorder?.isRecording && !redoCountdown.isRunning.value && !answerCountdown.isRunning.value">
                  {{ timerFormat(questionTime - questionTimeElapsed) }}
                </p>
                <p v-if="recorder?.isRecording && !redoCountdown.isRunning.value && !answerCountdown.isRunning.value">
                  {{ timerFormat(answerTime) }}
                </p>
              </div>
              <div
                v-if="recorder?.isRecording"
                class="teleprompter-text-size teleprompter-animation h-full px-4 text-center text-white"
              >
                <p>
                  {{ teleprompterScript }}
                </p>
              </div>
            </div>

            <div
              v-if="answerCountdown.isRunning.value"
              class="absolute top-0 z-20 flex h-full w-full flex-col items-center justify-center gap-6"
            >
              <p class="text-8xl text-white">{{ answerCountdownTime }}</p>
              <p class="text-5xl text-white">{{ $t('Take a deep breath...') }}</p>
            </div>

            <div v-if="redoCountdown.isRunning.value" class="absolute bottom-0 z-10 grid w-full flex-row gap-6">
              <div class="absolute h-full w-full bg-black opacity-60" />
              <div class="z-10 my-10 text-center text-white">
                <p class="mb-6 text-2xl">{{ route.query.script }}</p>
                <p class="mb-6 text-2xl font-semibold">{{ $t('Are you satisfied with your take?') }}</p>
                <p class="mb-6 text-2xl font-semibold text-primary-500">{{ timerFormat(redoCountdownTime) }}</p>
                <div class="flex items-center justify-center gap-6">
                  <BaseButton @click="redo"> {{ $t('Redo') }} </BaseButton>
                  <BaseButton severity="secondary" @click="saveQuestion"> {{ $t('Continue') }} </BaseButton>
                </div>
              </div>
            </div>

            <div
              v-if="teleprompterStarted && !redoCountdown.isRunning.value && !answerCountdown.isRunning.value"
              class="absolute bottom-0 z-10 flex w-full items-center justify-center p-6"
            >
              <BaseIcon
                v-if="!recorder?.isRecording && !answerCountdown.isRunning.value"
                class="cursor-pointer text-4xl text-red-500 ph-record-fill"
                @click="answerCountdown.start()"
              />
              <BaseIcon
                v-if="recorder?.isRecording && !answerCountdown.isRunning.value"
                class="cursor-pointer text-4xl text-red-500 ph-stop-circle-bold"
                @click="redoCountdown.start()"
              />
            </div>
          </MediaRecorder>
        </div>
      </div>

      <div v-if="answerUploading" class="relative min-h-[600px] w-full">
        <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
          <h1 class="mb-6 text-4xl font-semibold text-secondary-500 lg:text-5xl">
            {{ $t('Uploading Video') }}
          </h1>
          <p class="mb-8 text-lg font-medium lg:mb-20 lg:text-2xl">
            {{ $t('Please have a little patience.') }}
          </p>
          <BaseProgressBar class="mb-4 w-full sm:w-1/2" :value="answerVideoUploadProgress" />
          <p class="continue-text">{{ $t(`Uploading Progress`) }}</p>
        </div>
        <img class="absolute -left-56 bottom-0 z-10 lg:left-0" src="/images/done-left.png" alt="Left" />
        <img
          class="absolute -right-56 right-0 top-0 z-10 lg:right-0"
          src="/images/done-right-abstract.png"
          alt="Right"
        />
      </div>
      <VideoInterviewBrowserCompatibility
        v-model:visible="showBrowserCompatPopup"
        :compatibleBrowserList="compatibleBrowserList"
        :isOutdated="isBrowserOutdated"
      />
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import MediaRecorder from '~/components/MediaRecorder.vue'
import type { Closeup } from '~/ts/types/closeup.types'
import type { CompatibleBrowserList } from '~/ts/types/general.types'

definePageMeta({
  layout: 'candidate-layout',
  middleware: 'candidate-only',
})

const route = useRoute()
const router = useRouter()
const { confirm } = useConfirm()
const { getDetails } = useCandidateStore()
const { $apiV2 } = useNuxtApp()

// const { closeupData } = storeToRefs(useCandidateStore())
const { closeupData } = storeToRefs(useCloseupStore())

const teleprompterScript = computed(() => {
  const textKeyMap = {
    'Cover letter': 'coverLetterText',
    CV: 'cvText',
    Skills: 'skilltext',
  }
  const currentScriptType = textKeyMap[route.query.script as keyof typeof textKeyMap] as keyof Closeup
  return closeupData.value?.[currentScriptType]
})

const isNotCoverLetter = computed(() => {
  return route.query.script !== 'Cover letter'
})

const recorder = ref<InstanceType<typeof MediaRecorder>>()

// Same browser gate as the video interview: the recorder can't run on an
// unsupported browser (Safari on iOS above all), so it is blocked behind a modal.
const compatibleBrowserList = ref<CompatibleBrowserList | undefined>()
const isBrowserOutdated = ref<boolean>(false)
const showBrowserCompatPopup = ref<boolean>(false)
const teleprompterSpeed = ref(60)
const teleprompterFontSize = ref(route.query.script === 'Cover letter' ? 50 : 40)

const updateTeleprompterSpeed = () => {
  useCssVar('--teleprompter-speed').value = teleprompterSpeed.value + 's'
}
const updateTeleprompterFontSize = () => {
  useCssVar('--teleprompter-font-size').value = teleprompterFontSize.value + 'px'
}

const QUESTIONTIME = 30
const ANSWERTIME = 0
const REDOCOUNTDOWNTIME = useIsProd() ? 30 : 5 // 5 on staging, 30 on prod
const ANSWERCOUNTDOWNTIME = 5 // 5
const OneSecondInterval = 1000

const teleprompterStarted = ref(false)

const timerFormat = (time: number) => {
  const [timeMin, timeSec] = [Math.floor(time / 60), Math.floor(time % 60)]
  return `0${timeMin}`.slice(-2) + ' : ' + `0${timeSec}`.slice(-2)
}

const resetTimers = () => {
  questionTimer.stop()
  answerCountdown.stop()
  redoCountdown.stop()
  answerCountdown.stop()
  questionTime.value = QUESTIONTIME
  answerCountdownTime.value = ANSWERCOUNTDOWNTIME
  answerTime.value = ANSWERTIME
  redoCountdownTime.value = REDOCOUNTDOWNTIME
}

const start = () => {
  teleprompterStarted.value = true
  questionTimer.start()
}

const redo = () => {
  resetTimers()
  recorder.value?.stopRecording()
  recorder.value?.startStream()
  answerCountdown.start()
}

const questionTime = ref(QUESTIONTIME)
const questionTimeElapsed = ref(0)
const questionTimer = createInterval(() => {
  questionTimeElapsed.value++
  if (questionTimeElapsed.value === questionTime.value && !answerCountdown.isRunning.value) {
    answerCountdown.start()
  }
}, OneSecondInterval)

const answerCountdownTime = ref(ANSWERCOUNTDOWNTIME)
const answerCountdown = createInterval(() => {
  questionTimer.stop()
  answerCountdownTime.value--
  if (answerCountdownTime.value < 1) {
    startRecording()
  }
}, OneSecondInterval)

const startRecording = () => {
  answerCountdown.stop()
  answerTimer.start()
  recorder.value?.startRecording()
}

const answerTime = ref(ANSWERTIME)
const answerTimer = createInterval(() => {
  answerTime.value++
}, OneSecondInterval)

const redoCountdownTime = ref(REDOCOUNTDOWNTIME)
const redoCountdown = createInterval(() => {
  answerTimer.stop()
  redoCountdownTime.value--
  if (redoCountdownTime.value <= 1) {
    redoCountdown.stop()
    if (!savingQuestion.value) saveQuestion()
  }
}, OneSecondInterval)

const [savingQuestion, toggleSavingQuestion] = useToggle()

const saveQuestion = async () => {
  toggleSavingQuestion(true)
  resetTimers()
  try {
    const fileNamesMap = {
      'Cover letter': 'metruVideoCoverLetter',
      CV: 'metruVideoCV',
      Skills: 'metruVideoSkills',
    }

    const pageNumberMap = {
      metruVideoCoverLetter: 1,
      metruVideoCV: 2,
      metruVideoSkills: 3,
    }

    const scriptKey = route.query.script as keyof typeof fileNamesMap

    const recordedFile = await saveRecording(fileNamesMap[scriptKey])
    const formData = convertToFormData({
      candidateEmail: closeupData.value?.candidateEmail,
      candidateAccessible: true,
      metruAccessible: true,
      [fileNamesMap[scriptKey]]: recordedFile,
      [fileNamesMap[scriptKey] + 'Page']: pageNumberMap[fileNamesMap[scriptKey] as keyof typeof pageNumberMap],
    })

    // Upload not required at the moment for profile videos.
    const uploaded = await uploadAnswerVideo(formData)
    if (uploaded) {
      await getDetails()
      router.push('/candidate/closeup/teleprompter')
    } else {
      // Cancel returns to the "Are you satisfied with your take?" screen.
      redoCountdown.start()
    }
  } catch (e) {
    console.log(e)
  } finally {
    toggleSavingQuestion(false)
  }
}

const saveRecording = async (fileName: string): Promise<File> => {
  return new Promise((resolve, reject) => {
    recorder.value?.stopRecording().then(async () => {
      const blob = await recorder.value?.getBlob()
      fileName += '.mp4'
      if (blob) {
        const recordedFile = new File([blob], fileName, { type: 'video/mp4' })
        resolve(recordedFile)
      } else {
        reject(new Error('No recording data available'))
      }
    })
  })
}

const [answerUploading, toggleAnswerUploading] = useToggle()
const answerVideoUploadProgress = ref(0)

// Resolves true when the video is uploaded, false when the user gave up via Cancel.
const uploadAnswerVideo = async (data: FormData): Promise<boolean> => {
  toggleAnswerUploading(true)

  try {
    for (;;) {
      try {
        await uploadWithRetry(
          {
            method: 'POST',
            url: '/closeup/candidate/upload',
            data: data,
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
          {
            client: $apiV2,
            onProgress: percent => (answerVideoUploadProgress.value = percent),
          },
        )
        break
      } catch (e) {
        console.error(e)

        const response = await confirm({
          type: 'warning',
          title: 'Upload Failed',
          message: 'Your upload failed. Please check your internet connection and try again.',
          acceptBtnLabel: 'Re-Upload',
          rejectBtnLabel: 'Cancel',
        })

        if (!response.accepted) return false
      }
    }
    return true
  } finally {
    // Whatever path exits, never strand the uploading overlay.
    toggleAnswerUploading(false)
    answerVideoUploadProgress.value = 0
  }
}

const cancel = () => {
  resetTimers()
  recorder.value?.stopRecording()
  router.push('/candidate/closeup/teleprompter')
}

// Keep the phone screen awake while recording/uploading — screen-lock suspends the
// page and silently kills an in-flight upload.
const { request: requestWakeLock, release: releaseWakeLock } = useWakeLock()

onMounted(() => {
  const browser = isBrowserCompatible()
  compatibleBrowserList.value = browser.compatibleBrowserList
  isBrowserOutdated.value = browser.isOutdated
  showBrowserCompatPopup.value = !browser.isCompatible
  if (!browser.isCompatible) return

  requestWakeLock('screen').catch(() => {})
  recorder.value?.startStream()
  updateTeleprompterFontSize()
  updateTeleprompterSpeed()
})

onUnmounted(() => {
  releaseWakeLock()
})
</script>

<style lang="scss">
.teleprompter-text-size {
  font-size: var(--teleprompter-font-size);
}
.teleprompter-animation {
  animation: marquee var(--teleprompter-speed) linear infinite;

  @keyframes marquee {
    0% {
      transform: translate(0, 20%);
    }
    100% {
      transform: translate(0, -100%);
    }
  }
}
</style>
