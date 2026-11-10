<template>
  <div v-if="jobcodeData" class="h-full">
    <div v-auto-animate class="h-full">
      <ProfileVideoAnswerUploading v-if="answerUploading" :progress="answerVideoUploadProgress" />
      <ProfileVideoRecordingDone
        v-if="isRecordingDone"
        :progress="answerDownloadProgress"
        :canGoToTrimming="canGoToTrimming"
      />

      <div v-if="!answerUploading && !isRecordingDone" class="h-full max-h-fit">
        <div class="relative h-full overflow-hidden">
          <video
            v-show="
              !recorder?.isRecording &&
              currentQuestion &&
              !redoCountdown.isRunning.value &&
              !answerCountdown.isRunning.value
            "
            ref="questionVideo"
            class="question-video h-full w-full rounded-xl bg-primary-500"
            :class="currentQuestion?.video_path ? 'object-cover' : 'object-contain'"
            :src="
              currentQuestion
                ? currentQuestion.video_path
                  ? currentQuestion.video_path
                  : currentQuestion.question_text_path
                : ''
            "
            preload="metadata"
            autoplay
            disablepictureinpicture
            playsinline
            controlslist="nodownload"
            @contextmenu="
              e => {
                e.preventDefault()
              }
            "
          />
          <MediaRecorder ref="recorder" portrait>
            <div class="absolute top-0 flex h-4/6 w-full items-center justify-center">
              <img
                v-if="recorder?.isRecording"
                alt="Face cutout with camera hole"
                src="/images/face-cutout-camera.png"
                class="aspect-auto"
                :class="[questionNumber % 2 !== 0 ? 'w-56' : 'w-80']"
              />
            </div>
          </MediaRecorder>

          <div
            v-if="
              answerCountdown.isRunning.value ||
              redoCountdown.isRunning.value ||
              (!recorder?.isRecording &&
                currentQuestion &&
                !currentQuestion.video_path &&
                !currentQuestion.question_text_path)
            "
            class="absolute top-0 z-10 h-full w-full rounded-lg bg-black opacity-50"
          />

          <div class="absolute top-0 z-10 h-full w-full">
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
              <p v-if="redoCountdown.isRunning.value || answerCountdown.isRunning.value">00 : 00</p>
            </div>
          </div>

          <div
            v-if="answerCountdown.isRunning.value"
            class="absolute top-0 z-20 flex h-full w-full flex-col items-center justify-center gap-6"
          >
            <p class="text-8xl text-white">{{ answerCountdownTime }}</p>
            <p class="text-2xl text-white">{{ $t('candidate.profileVideo.breathe') }}</p>
          </div>

          <button
            v-if="
              needsManualPlay &&
              (currentQuestion?.video_path || currentQuestion?.question_text_path) &&
              !recorder?.isRecording &&
              !redoCountdown.isRunning.value &&
              !answerCountdown.isRunning.value
            "
            type="button"
            class="absolute top-0 z-30 flex h-full w-full flex-col items-center justify-center gap-4 text-white"
            :class="isIosDevice ? 'bg-black' : 'bg-black/60'"
            @click="playQuestionVideo"
          >
            <div class="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
              <div class="ml-1 h-0 w-0 border-y-[14px] border-l-[20px] border-y-transparent border-l-white" />
            </div>
            <p class="text-lg font-semibold">{{ $t('candidate.profileVideo.tapToPlay') }}</p>
          </button>
        </div>

        <div class="absolute bottom-0 z-10 w-full">
          <div class="rounded-t-xl bg-surface-900/30 p-2 text-surface-0 backdrop-blur-xl">
            <div class="flex h-full flex-col items-center justify-between">
              <div v-if="currentQuestion" class="text-center">
                <p class="mb-4 mt-6 text-xl">{{ $t('candidate.profileVideo.question', { n: questionNumber }) }}</p>
                <p v-if="!redoCountdown.isRunning.value" class="mb-6 text-2xl font-semibold">
                  {{ currentQuestion.question_text }}
                </p>
                <div v-if="redoCountdown.isRunning.value" class="">
                  <p class="mb-2 text-2xl font-semibold">
                    {{
                      currentQuestion.numberOfRedo > 1
                        ? $t('candidate.profileVideo.satisfied')
                        : $t('candidate.profileVideo.recordingDone')
                    }}
                  </p>
                  <p v-if="redoCountdown.isRunning.value" class="text-2xl text-secondary-500">
                    {{ timerFormat(redoCountdownTime) }}
                  </p>
                  <p class="mt-2">{{ $t('candidate.profileVideo.doingGreat') }}</p>
                </div>
              </div>

              <div v-if="currentQuestion">
                <div v-if="redoCountdown.isRunning.value" class="my-4 flex gap-6">
                  <BaseButton
                    v-if="currentQuestion.numberOfRedo > 1 || currentQuestion.numberOfRedo === -1"
                    @click="repeatQuestion"
                  >
                    {{
                      currentQuestion.numberOfRedo !== -1
                        ? $t('candidate.profileVideo.redosLeft', currentQuestion.numberOfRedo - 1)
                        : $t('candidate.profileVideo.redo')
                    }}
                  </BaseButton>

                  <BaseButton severity="secondary" @click="saveQuestion()">
                    {{
                      questionNumber === questions?.length
                        ? $t('candidate.profileVideo.finish')
                        : $t('candidate.profileVideo.continue')
                    }}
                  </BaseButton>
                </div>
                <div v-if="!redoCountdown.isRunning.value" class="mb-4">
                  <BaseButton v-if="!recorder?.isRecording && !answerCountdown.isRunning.value" @click="start">
                    {{ $t('candidate.profileVideo.startRecording') }}
                  </BaseButton>
                  <BaseButton
                    v-if="recorder?.isRecording && !answerCountdown.isRunning.value"
                    :disabled="!enableStopRecording"
                    @click="stopRecordingSession"
                  >
                    {{ $t('candidate.profileVideo.stopRecording') }}
                  </BaseButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import MediaRecorder from '~/components/MediaRecorder.vue'
import type { Question, QuestionTrackRA } from '~/ts/types/jobcode.types'
const recorder = ref<InstanceType<typeof MediaRecorder>>()
const questionVideo = ref<HTMLVideoElement>()

const { showWarning } = useMetruToast()
const { t } = useI18n()
const { confirm } = useConfirm()

const QUESTIONTIME = 20
const ANSWERTIME = 90
const REDOCOUNTDOWNTIME = useIsProd() ? 30 : 5 // 5 on staging, 30 on prod
const ANSWERCOUNTDOWNTIME = 5 // 5
const ENABLE_STOP_RECORDING = 10 // 10
const OneSecondInterval = 1000

const { uploadProfileVideoAnswer } = useProfileVideoStore()
const { interviewQuestions, jobcodeData, videosRecorded } = storeToRefs(useProfileVideoStore())
const questions = ref<Question[]>()
const currentQuestionIndex = ref(0)
const currentQuestion = ref<Question>()
const isRecordingDone = ref(false)
const answerDownloadProgress = ref(0)
const answerVideoUploadProgress = ref(0)
const canGoToTrimming = ref(false)
const questionNumber = ref(1)

// All Timers defined here.

const stopAllRunningTimers = () => {
  questionTimer.stop()
  answerCountdown.stop()
  redoCountdown.stop()
  answerTimer.stop()
  questionTime.value = QUESTIONTIME
  questionTimeElapsed.value = 0
  answerCountdownTime.value = ANSWERCOUNTDOWNTIME
  redoCountdownTime.value = REDOCOUNTDOWNTIME
  answerTime.value = ANSWERTIME
}

const questionTime = ref(QUESTIONTIME)
const questionTimeElapsed = ref(0)
const questionTimer = createInterval(() => {
  questionTimeElapsed.value++
  if (questionTimeElapsed.value === questionTime.value && !answerCountdown.isRunning.value) {
    stopAllRunningTimers()
    questionVideo.value?.pause()
    answerCountdown.start()
  }
}, OneSecondInterval)

const start = () => {
  questionVideo.value?.pause()
  answerCountdown.start()
}

const answerCountdownTime = ref(ANSWERCOUNTDOWNTIME)
const answerCountdown = createInterval(() => {
  answerCountdownTime.value--
  if (answerCountdownTime.value < 1) {
    answerCountdown.stop()
    stopAllRunningTimers()
    startRecording()
  }
}, OneSecondInterval)

const redoCountdownTime = ref(REDOCOUNTDOWNTIME)
const redoCountdown = createInterval(() => {
  redoCountdownTime.value--
  if (redoCountdownTime.value <= 1) {
    redoCountdown.stop()
    if (!savingQuestion.value) saveQuestion()
  }
}, OneSecondInterval)

const needsManualPlay = ref(false)
// iOS still paints its native start-playback glyph despite the .question-video CSS, and it shows
// through a translucent overlay (double play button) — so on iOS the overlay is fully opaque.
const isIosDevice = detectPlatform() === 'iOS'

const playQuestionVideo = async () => {
  const el = questionVideo.value
  if (!el) return
  try {
    await el.play()
    needsManualPlay.value = false
    if (!questionTimer.isRunning.value) questionTimer.start()
  } catch (e) {
    console.warn('Manual question video play failed', e)
  }
}

const enableStopRecording = ref(false)
const answerTime = ref(ANSWERTIME)
const answerTimer = createInterval(() => {
  answerTime.value--
  if (!currentQuestion.value) return
  if (answerTime.value === currentQuestion.value.questionAnswerTime - ENABLE_STOP_RECORDING)
    enableStopRecording.value = true
  if (answerTime.value < 1) {
    stopRecordingSession()
  }
}, OneSecondInterval)

const initiateRecordingProcess = async () => {
  if (!interviewQuestions.value) return
  questions.value = [...interviewQuestions.value]
  currentQuestion.value = questions.value[currentQuestionIndex.value]
  try {
    questions.value = [...interviewQuestions.value]
    if (!questions.value.length) {
      showWarning({ message: t('candidate.profileVideo.noQuestions') })
    }
    if (!isRecordingDone.value) {
      await startQuestion()
    }
  } catch (e) {
    console.log(e)
  }
}

const startQuestion = async () => {
  enableStopRecording.value = false
  currentQuestion.value = questions.value?.[currentQuestionIndex.value]
  if (!currentQuestion.value) return
  const questionTracking: Partial<QuestionTrackRA>[] = [
    { questionNo: currentQuestion.value?.question_no, triesConsumed: 1 },
  ]

  if (jobcodeData.value?.uploadIL && currentQuestionIndex.value > 0 && questions.value?.length) {
    questionTracking.push({
      questionNo: questions.value?.[currentQuestionIndex.value - 1].question_no,
      uploaded: true,
    })
  }

  if (!currentQuestion.value) return
  const { vidDuration, video_path, questionViewTime, questionAnswerTime } = currentQuestion.value
  questionTime.value = video_path ? vidDuration : questionViewTime // If video question then use video duration else use the viewTime.
  answerTime.value = questionAnswerTime
  // For text-only questions there's nothing to play — start the timer immediately.
  // For video questions, the watcher starts the timer once playback actually begins,
  // so the timer doesn't drain while the user is staring at a frozen frame.
  if (!video_path) questionTimer.start()
  recorder.value?.startStream()
}

const startRecording = () => {
  stopAllRunningTimers()
  answerTimer.start()
  recorder.value?.startRecording()
}

const [savingQuestion, toggleSavingQuestion] = useToggle()

const saveQuestion = async () => {
  toggleSavingQuestion(true)
  stopAllRunningTimers()
  try {
    if (!currentQuestion.value) return
    const recordedFile = await saveRecording(currentQuestion.value.question_no, currentQuestion.value.arrIndex)
    const uploaded = await uploadAnswerVideo(currentQuestion.value.question_no, recordedFile)
    // Cancel puts the user back on the redo screen so they can retry or redo.
    if (!uploaded) redoCountdown.start()
  } catch (e) {
    console.log(e)
  } finally {
    toggleSavingQuestion(false)
  }
}

const [answerUploading, toggleAnswerUploading] = useToggle()

// Resolves true when the answer is uploaded, false when the user gave up via Cancel.
const uploadAnswerVideo = async (questionNo: number, videoFile: File): Promise<boolean> => {
  toggleAnswerUploading(true)

  try {
    for (;;) {
      try {
        // A fresh upload link is issued for every attempt.
        const uploadUrl = await uploadProfileVideoAnswer({ questionNo })
        await uploadWithRetry(
          {
            method: 'PUT',
            url: uploadUrl,
            data: videoFile,
            headers: {
              'Content-Type': 'video/mp4',
            },
          },
          { onProgress: percent => (answerVideoUploadProgress.value = percent) },
        )
        break
      } catch (e) {
        console.error(e)

        const response = await confirm({
          type: 'warning',
          title: t('global.toasts.uploadFailed'),
          message: t('candidate.profileVideo.uploadFailed'),
          acceptBtnLabel: t('global.buttons.reupload'),
          rejectBtnLabel: t('global.buttons.cancel'),
        })

        if (!response.accepted) return false
      }
    }

    await nextQuestion()
    return true
  } finally {
    // Whatever path exits, never strand the "Uploading your previous answer" overlay.
    toggleAnswerUploading(false)
    answerVideoUploadProgress.value = 0
  }
}

const nextQuestion = async () => {
  toggleAnswerUploading(false)
  answerVideoUploadProgress.value = 0
  currentQuestionIndex.value++
  questionNumber.value++
  if (questionNumber.value <= questions.value?.length!) {
    await recorder.value?.startStream()
    startQuestion()
  } else {
    recorder.value?.stopRecording()
    isRecordingDone.value = true
    // Navigate to trimming screen
    canGoToTrimming.value = true
  }
}

const repeatQuestion = async () => {
  stopAllRunningTimers()
  recorder.value?.stopRecording()
  questionVideo.value?.load()
  if (!currentQuestion.value) return
  if (currentQuestion.value?.numberOfRedo > 0) currentQuestion.value.numberOfRedo--
  startQuestion()
}

const stopRecordingSession = async () => {
  stopAllRunningTimers()
  redoCountdown.start()
  if (currentQuestion.value?.numberOfRedo === 0) {
    if (!savingQuestion.value) saveQuestion()
  }
}

const saveRecording = async (questionNo: number, arrIndex: number): Promise<File> => {
  return new Promise((resolve, reject) => {
    recorder.value?.stopRecording().then(async () => {
      const blob = await recorder.value?.getBlob()
      const fileName = `answer-${questionNo}.mp4`
      if (blob) {
        const recordedFile = new File([blob], fileName, { type: 'video/mp4' })
        if (videosRecorded.value.findIndex(item => item.fileName === fileName) < 0) {
          videosRecorded.value.push({
            file: recordedFile,
            fileName,
            duration: 0.0,
            questionNo,
            arrIndex,
          })
        }
        resolve(recordedFile)
      } else {
        reject(new Error('No recording data available'))
      }
    })
  })
}

// On iOS WebKit (incl. Chrome iOS), programmatic play() between questions is
// blocked by the autoplay policy because the user-gesture chain is broken by
// the answer upload. When that happens we surface a tap-to-play overlay so the
// user's tap becomes the gesture that unblocks playback.
watch(
  () => currentQuestion.value?.question_no,
  async questionNo => {
    if (!questionNo) return
    await nextTick()
    const el = questionVideo.value
    if (!el) return
    // Pick up the new :src and wait until the element has enough data to start —
    // otherwise play() can resolve while the frame stays frozen on a half-loaded
    // buffer.
    el.load()
    await new Promise<void>(resolve => {
      if (el.readyState >= 2) return resolve()
      const done = () => {
        el.removeEventListener('loadeddata', done)
        resolve()
      }
      el.addEventListener('loadeddata', done, { once: true })
      setTimeout(done, 3000)
    })
    try {
      await el.play()
      needsManualPlay.value = false
      if (!questionTimer.isRunning.value) questionTimer.start()
    } catch (e: any) {
      if (e?.name === 'NotAllowedError') {
        needsManualPlay.value = true
      } else {
        console.warn('Question video play failed', e)
      }
    }
  },
)

// Keep the phone screen awake while recording/uploading — screen-lock suspends the
// page and silently kills an in-flight upload.
const { request: requestWakeLock, release: releaseWakeLock } = useWakeLock()

onMounted(() => {
  requestWakeLock('screen').catch(() => {})
  initiateRecordingProcess()
})

onUnmounted(() => {
  releaseWakeLock()
})
</script>
