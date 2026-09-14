<template>
  <div v-if="jobcodeData">
    <BaseCard class="mx-6 h-fit lg:h-[600px]" pt:body="p-0 h-full" pt:content="p-0 h-full">
      <template #content>
        <div v-auto-animate class="h-full max-h-fit">
          <VideoInterviewAnswerUploading v-if="answerUploading" :progress="answerVideoUploadProgress" />
          <VideoInterviewRecordingDone
            v-if="isRecordingDone"
            :progress="answerDownloadProgress"
            :canGoToTrimming="canGoToTrimming"
          />

          <div v-if="!answerUploading && !isRecordingDone" class="grid h-full max-h-fit grid-cols-12">
            <div class="relative col-span-12 overflow-hidden lg:col-span-7">
              <video
                v-show="
                  !recorder?.isRecording &&
                  currentQuestion &&
                  !redoCountdown.isRunning.value &&
                  !answerCountdown.isRunning.value
                "
                ref="questionVideo"
                class="question-video h-full min-h-96 w-full rounded-xl bg-primary-500"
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
              <MediaRecorder ref="recorder" />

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
                  <p
                    v-if="!recorder?.isRecording && !redoCountdown.isRunning.value && !answerCountdown.isRunning.value"
                  >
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
                <p class="absolute bottom-4 text-2xl text-white">{{ $t('Take a deep breath...') }}</p>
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
                class="absolute top-0 z-30 flex h-full w-full flex-col items-center justify-center gap-4 rounded-xl text-white"
                :class="isIosDevice ? 'bg-black' : 'bg-black/60'"
                @click="playQuestionVideo"
              >
                <div class="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                  <div class="ml-1 h-0 w-0 border-y-[14px] border-l-[20px] border-y-transparent border-l-white" />
                </div>
                <p class="text-lg font-semibold">{{ $t('Tap to play question') }}</p>
              </button>
            </div>

            <div class="relative col-span-12 p-10 lg:col-span-5">
              <div class="flex h-full flex-col items-center justify-between">
                <!-- Question Progress indicators -->
                <div class="flex w-full justify-center gap-2">
                  <div
                    v-for="(item, index) in questions?.length"
                    :key="index"
                    :class="` ${currentQuestionIndex >= index ? '!w-20 !bg-primary-500' : ''}`"
                    class="h-2 w-2 rounded-full bg-secondary-500 transition-[width] duration-300"
                  />
                </div>

                <div v-if="currentQuestion" class="text-center">
                  <p class="mb-6 text-xl">{{ $t('Question') }} {{ currentQuestionIndex + 1 }}</p>
                  <p v-if="!redoCountdown.isRunning.value" class="text-2xl font-semibold">
                    {{ currentQuestion.question_text }}
                  </p>
                  <div v-if="redoCountdown.isRunning.value" class="">
                    <p class="mb-6 text-2xl font-semibold">
                      {{
                        currentQuestion.numberOfRedo > 1
                          ? $t('Are you satisfied with your answer?')
                          : $t('You are done with your recording.')
                      }}
                    </p>
                    <p v-if="redoCountdown.isRunning.value" class="text-2xl text-secondary-500">
                      {{ timerFormat(redoCountdownTime) }}
                    </p>
                    <p class="mt-5">{{ $t(`You're doing great!`) }}</p>
                  </div>
                </div>

                <div v-if="currentQuestion">
                  <div v-if="redoCountdown.isRunning.value" class="flex gap-6">
                    <BaseButton
                      v-if="currentQuestion.numberOfRedo > 1 || currentQuestion.numberOfRedo === -1"
                      @click="repeatQuestion"
                    >
                      {{
                        currentQuestion.numberOfRedo !== -1
                          ? `${currentQuestion.numberOfRedo - 1} ${
                              currentQuestion.numberOfRedo > 1 ? $t('redos left') : $t('redo left')
                            }`
                          : $t('Redo')
                      }}
                    </BaseButton>

                    <BaseButton severity="secondary" @click="saveQuestion()">
                      {{ currentQuestionIndex === questions?.length ? $t('Finish') : $t('Continue') }}
                    </BaseButton>
                  </div>
                  <div v-if="!redoCountdown.isRunning.value">
                    <BaseButton v-if="!recorder?.isRecording && !answerCountdown.isRunning.value" @click="start()">
                      {{ $t('Start recording') }}
                    </BaseButton>
                    <BaseButton
                      v-if="recorder?.isRecording && !answerCountdown.isRunning.value"
                      :disabled="!enableStopRecording"
                      @click="stopRecordingSession"
                    >
                      {{ $t('Stop recording') }}
                    </BaseButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </BaseCard>
    <VideoInterviewOption ref="optin" />
  </div>
</template>

<script setup lang="ts">
import axios, { type AxiosProgressEvent } from 'axios'
import MediaRecorder from '~/components/MediaRecorder.vue'
import type { Question, QuestionTrackRA } from '~/ts/types/jobcode.types'
const recorder = ref<InstanceType<typeof MediaRecorder>>()
const questionVideo = ref<HTMLVideoElement>()

const { showWarning } = useMetruToast()
const { confirm } = useConfirm()

const QUESTIONTIME = 20
const ANSWERTIME = 90
const REDOCOUNTDOWNTIME = useIsProd() ? 30 : 5 // 5 on staging, 30 on prod
const ANSWERCOUNTDOWNTIME = 5 // 5
const ENABLE_STOP_RECORDING = 10 // 10
const OneSecondInterval = 1000

const { saveInterviewTrackData } = useJobcodeStore()
const { interviewQuestions, continueIL, interviewTrackingData, jobcodeData, videosRecorded } =
  storeToRefs(useJobcodeStore())
const questions = ref<Question[]>()
const currentQuestionIndex = ref(0)
const currentQuestion = ref<Question>()
const isRecordingDone = ref(false)
const answerDownloadProgress = ref(0)
const answerVideoUploadProgress = ref(0)
const canGoToTrimming = ref(false)

// All Timers defined here.

const stopAllRunningTimers = () => {
  questionTimer.stop()
  answerCountdown.stop()
  redoCountdown.stop()
  answerTimer.stop()
  questionTime.value = QUESTIONTIME
  answerCountdownTime.value = ANSWERCOUNTDOWNTIME
  redoCountdownTime.value = REDOCOUNTDOWNTIME
  // Reset to the recruiter-configured answer time for this question, not the constant —
  // startRecording() calls this right before answerTimer.start(), so a hardcoded reset here
  // would override the value startQuestion() read from the jobcode and every recording would
  // count down from ANSWERTIME instead.
  answerTime.value = currentQuestion.value?.questionAnswerTime ?? ANSWERTIME
  // console.log(questionTime.value)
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

const answerCountdownTime = ref(ANSWERCOUNTDOWNTIME)
const answerCountdown = createInterval(() => {
  answerCountdownTime.value--
  if (answerCountdownTime.value < 1) {
    // if (!noReset) {
    //     this.answerCountdownTime = ANSWERCOUNTDOWNTIME
    //     this.answerCountdownRunning = false
    //   }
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

const enableStopRecording = ref(false)
const answerTime = ref(ANSWERTIME)
const answerTimer = createInterval(() => {
  answerTime.value--
  if (!currentQuestion.value) return
  // `<=` not `===`: a strict equality only ever matches one exact tick value, so any drift
  // between answerTime's starting value and questionAnswerTime left the button disabled for
  // the whole recording. The flag is only cleared in startQuestion(), so latching it on is safe.
  if (answerTime.value <= currentQuestion.value.questionAnswerTime - ENABLE_STOP_RECORDING)
    enableStopRecording.value = true
  if (answerTime.value < 1) {
    stopRecordingSession()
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
  } catch (e) {
    console.warn('Manual question video play failed', e)
  }
}

// On iOS WebKit (incl. Chrome iOS), autoplay of the question video is blocked when
// the user-gesture chain is broken (answer upload between questions, Low Power Mode).
// The native start-playback button is covered by an opaque overlay on iOS, so we
// surface a tap-to-play overlay — the user's tap becomes the gesture that unblocks
// playback. Timers are untouched here: startQuestion already runs them.
watch(
  () => currentQuestion.value?.question_no,
  async questionNo => {
    if (!questionNo) return
    await nextTick()
    const el = questionVideo.value
    if (!el) return
    // Pick up the new :src and wait until the element has enough data to start —
    // otherwise play() can resolve while the frame stays frozen on a half-loaded buffer.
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
    } catch (e) {
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        needsManualPlay.value = true
      } else {
        console.warn('Question video play failed', e)
      }
    }
  },
)

const initiateRecordingProcess = async () => {
  if (!interviewQuestions.value) return
  questions.value = [...interviewQuestions.value]
  console.log('interviewQuestions: ', interviewQuestions.value)
  currentQuestion.value = questions.value[currentQuestionIndex.value]
  try {
    if (continueIL.value) {
      await continuePreviousAttempt()
    } else {
      await saveInterviewTrackData({ opt: 'restart' })
      questions.value = [...interviewQuestions.value]
    }
    if (!questions.value.length) {
      showWarning({ message: `No questions available` })
    }
    if (!isRecordingDone.value) {
      await startQuestion()
    }
  } catch (e) {
    console.log(e)
  }
}

const start = () => {
  questionVideo.value?.pause()
  answerCountdown.start()
}

const startQuestion = async () => {
  questionTimeElapsed.value = 0
  enableStopRecording.value = false
  currentQuestion.value = questions.value?.[currentQuestionIndex.value]
  // If no redos left, Skip to next quest
  // if (this.question.numberOfRedo === 0) {
  //   this.question = this.questions[this.currentQuestion++]
  // }
  // Consume a try as soon as the question is started and also update previous question with upload status.
  // new try gives us new upload link.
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
  await saveInterviewTrackData({ opt: 'redos', questions: questionTracking })

  if (!currentQuestion.value) return
  const { vidDuration, video_path, questionViewTime, questionAnswerTime } = currentQuestion.value
  questionTime.value = vidDuration // If video question then use video duration else use the viewTime.
  answerTime.value = questionAnswerTime
  questionTimer.start()
  recorder.value?.startStream()

  // this.$emit('activeQuestion', question_no)
}

const continuePreviousAttempt = async () => {
  if (!interviewTrackingData.value) return
  interviewTrackingData.value.questionTrackRA.forEach(question => {
    if (question.uploaded) {
      currentQuestionIndex.value++
      currentQuestion.value = questions.value?.[currentQuestionIndex.value]
    }
  })
  const lastQuestion = currentQuestionIndex.value === interviewQuestions.value?.length
  if (lastQuestion) {
    downloadAllAnswerVideos()
  }
}

const downloadAnswer = async (url: string) => {
  return await axios.get(url, {
    headers: {
      'Content-Type': 'video/mp4',
    },
    responseType: 'blob',
    //transformRequest helps in modifiying individual request headers for one instance only.
    //https://stackoverflow.com/a/62724928
    // transformRequest: (data, headers) => {
    //   delete headers.common['Authorization']
    //   return data
    // },
    onDownloadProgress: function (progressEvent: AxiosProgressEvent) {
      if (questions.value && progressEvent.total) {
        answerDownloadProgress.value += Math.round(
          (progressEvent.loaded / progressEvent.total) * (100 / questions.value?.length),
        )
        if (answerDownloadProgress.value > 100) answerDownloadProgress.value = 100
      }
    },
  })
}

const downloadAllAnswerVideos = async () => {
  const uploadedQuestions = interviewTrackingData.value.questionTrackRA.filter(question => question.uploaded)
  isRecordingDone.value = true
  //Download all answer videos before moving to trimming screen.
  const questionsToBeDownloaded = uploadedQuestions.map(async question => {
    const blob = (await downloadAnswer(question.accessLink)).data
    return { blob: blob, questionNo: question.questionNo }
  })

  try {
    const uploadedVideos = await Promise.all(questionsToBeDownloaded)

    console.log('uploaded questions', uploadedQuestions)
    console.log('uploaded Vids', uploadedVideos)
    const answerVideos = uploadedVideos.map((question, index) => {
      const fileName = `answer-${question.questionNo}.mp4`
      // let recordedFile = new File([question.blob], fileName, {
      //   type: this.isWebMSupported ? 'video/webm' : 'video/mp4',
      // })
      const recordedFile = new File([question.blob], fileName, {
        type: 'video/mp4',
      })
      // if (this.videosRecorded.findIndex(item => item.fileName === fileName) < 0) {
      return {
        file: recordedFile,
        duration: 0.0,
        questionNo: question.questionNo,
        arrIndex: index + 1,
        fileName,
      }
      // }
    })
    videosRecorded.value = [...answerVideos]

    recorder.value?.stopRecording()
    console.log('recordedVids', videosRecorded.value)
    // Navigate to trimming screen
    canGoToTrimming.value = true
    console.log('%cInterview Tracking Data Object (ITDO)', 'color: blue; font-size: 20px')
    console.log(interviewTrackingData.value)
  } catch (e) {
    console.error(e)
    showWarning({
      title: 'Error',
      message: 'There was an error while preparing the trimming screen, Please contact support!',
    })
  }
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
    if (jobcodeData.value?.uploadIL) {
      const uploaded = await uploadAnswerVideo(currentQuestion.value.question_no, recordedFile)
      // Cancel puts the user back on the redo screen so they can retry or redo.
      if (!uploaded) redoCountdown.start()
    } else {
      nextQuestion()
    }
  } catch (e) {
    console.log(e)
  } finally {
    toggleSavingQuestion(false)
  }
}

const [answerUploading, toggleAnswerUploading] = useToggle()

// Resolves true when the answer is uploaded, false when the user gave up via Cancel.
const uploadAnswerVideo = async (questionNo: number, videoFile: File): Promise<boolean> => {
  if (!jobcodeData.value?.uploadIL) {
    toggleAnswerUploading(false)
    nextQuestion()
    return true
  }
  toggleAnswerUploading(true)

  try {
    for (;;) {
      // Re-resolve the link on every attempt so a track update that arrived meanwhile is picked up.
      const uploadUrl = interviewTrackingData.value?.questionTrackRA.find(
        question => question.questionNo === questionNo,
      )?.uploadLink
      try {
        await uploadWithRetry(
          {
            method: 'PUT',
            url: uploadUrl,
            data: videoFile,
            headers: {
              'Content-Type': videoFile.type || 'video/mp4',
            },
          },
          { onProgress: percent => (answerVideoUploadProgress.value = percent) },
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

    if (currentQuestionIndex.value === (questions.value?.length ?? 0) - 1)
      await saveInterviewTrackData({
        opt: 'redos',
        questions: [{ questionNo: questionNo, uploaded: true }],
        interviewState: 'D',
      })
    nextQuestion()
    return true
  } finally {
    // Whatever path exits, never strand the "Uploading your previous answer" overlay.
    toggleAnswerUploading(false)
    answerVideoUploadProgress.value = 0
  }
}

const nextQuestion = () => {
  toggleAnswerUploading(false)
  answerVideoUploadProgress.value = 0
  currentQuestionIndex.value = currentQuestionIndex.value + 1
  if (currentQuestionIndex.value !== questions.value?.length) {
    startQuestion()
  } else {
    downloadAllAnswerVideos()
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
      const mimeType = recorder.value?.getMimeType() || 'video/mp4'
      const ext = mimeType.startsWith('video/webm') ? 'webm' : 'mp4'
      const fileName = `answer-${questionNo}.${ext}`
      if (blob) {
        const recordedFile = new File([blob], fileName, { type: mimeType })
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
