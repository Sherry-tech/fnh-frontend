<template>
  <div v-if="jobcodeData">
    <BaseCard
      class="mx-6 h-fit lg:h-[600px]"
      :class="{ '!mx-0 !rounded-none !bg-transparent !shadow-none': mobileBareCard }"
      pt:body="p-0 h-full"
      pt:content="p-0 h-full"
    >
      <template #content>
        <div v-auto-animate class="h-full max-h-fit">
          <VideoInterviewAnswerUploading v-if="answerUploading && isLgScreen" :progress="answerVideoUploadProgress" />
          <VideoInterviewUploadMobile
            v-if="answerUploading && !isLgScreen"
            :answer-number="currentQuestionIndex + 1"
            :question-count="questions?.length ?? 0"
            :progress="answerVideoUploadProgress"
            :next="nextQuestionInfo"
          />
          <VideoInterviewRecordingDone
            v-if="isRecordingDone"
            :progress="answerDownloadProgress"
            :canGoToTrimming="canGoToTrimming"
          />

          <div
            v-if="!answerUploading && !isRecordingDone"
            :class="isLgScreen ? 'grid h-full max-h-fit grid-cols-12' : 'flex min-h-[calc(100dvh-6.5rem)] flex-col'"
          >
            <div v-if="mobileQuestionScreen" class="px-5 pb-3">
              <p class="text-[15px] font-bold leading-5 text-surface-900">
                {{
                  $t('videoInterview.question.questionOf', {
                    current: currentQuestionIndex + 1,
                    total: questions?.length ?? 0,
                  })
                }}
              </p>
              <div class="mt-2 flex gap-1" aria-hidden="true">
                <span
                  v-for="(_, index) in questions?.length ?? 0"
                  :key="index"
                  class="h-1 flex-1 rounded-full"
                  :class="index <= currentQuestionIndex ? 'bg-secondary-500' : 'bg-surface-300'"
                />
              </div>
            </div>

            <div
              class="col-span-12 overflow-hidden lg:col-span-7"
              :class="cameraContainerClass"
              :style="cameraContainerStyle"
            >
              <video
                v-show="questionVideoVisible"
                ref="questionVideo"
                class="question-video h-full min-h-96 w-full rounded-xl bg-primary-500"
                :class="[
                  currentQuestion?.video_path && !mobileQuestionScreen ? 'object-cover' : 'object-contain',
                  { 'absolute inset-0 !min-h-0 !rounded-none !bg-transparent': mobileQuestionScreen },
                ]"
                :autoplay="!nextQuestionPrompt"
                :src="
                  currentQuestion
                    ? currentQuestion.video_path
                      ? currentQuestion.video_path
                      : currentQuestion.question_text_path
                    : ''
                "
                preload="metadata"
                disablepictureinpicture
                playsinline
                controlslist="nodownload"
                @loadedmetadata="onQuestionVideoMetadata"
                @timeupdate="onQuestionVideoTime"
                @playing="onQuestionVideoPlaying"
                @pause="questionVideoPlaying = false"
                @ended="onQuestionVideoEnded"
                @emptied="onQuestionVideoEmptied"
                @contextmenu="
                  e => {
                    e.preventDefault()
                  }
                "
              />
              <!-- `contents` keeps desktop and the full-screen recording layer as before; on the mobile
                   question screen the live camera becomes a small self-view in the card's corner. -->
              <div :class="recorderSlotClass">
                <MediaRecorder ref="recorder" />
              </div>

              <div
                v-if="
                  answerCountdown.isRunning.value ||
                  redoCountdown.isRunning.value ||
                  (isLgScreen &&
                    !recorder?.isRecording &&
                    currentQuestion &&
                    !currentQuestion.video_path &&
                    !currentQuestion.question_text_path)
                "
                class="absolute top-0 z-10 h-full w-full rounded-lg bg-black opacity-50"
              />

              <div
                v-if="mobileQuestionScreen && hasQuestionVideo && !needsManualPlay && questionProgress"
                class="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-center gap-2.5 rounded-full bg-black/60 px-2.5 py-1.5 text-white"
                aria-hidden="true"
              >
                <span class="text-xs font-bold tabular-nums">
                  {{ formatClock(questionProgress.time) }} / {{ formatClock(questionProgress.total) }}
                </span>
                <span class="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
                  <span
                    class="block h-full bg-white transition-[width] duration-300 ease-linear"
                    :style="{ width: `${Math.min(100, (questionProgress.time / questionProgress.total) * 100)}%` }"
                  />
                </span>
              </div>

              <div v-if="isLgScreen" class="absolute top-0 z-10 h-full w-full">
                <div
                  class="relative mx-auto h-8 w-40 rounded-b-lg bg-surface-800 text-center text-xl font-semibold text-white"
                >
                  <div v-if="recorder?.isRecording" class="absolute left-4 top-2 h-4 w-4 rounded-full bg-red-600">
                    <div class="absolute left-0 top-0 h-4 w-4 animate-ping rounded-full bg-red-600" />
                  </div>
                  <p
                    v-if="!recorder?.isRecording && !redoCountdown.isRunning.value && !answerCountdown.isRunning.value"
                  >
                    {{
                      timerFormat(secondsUntilAutoStart ?? Math.max(0, Math.ceil(questionTime - questionTimeElapsed)))
                    }}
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
                <p v-if="!mobileRecordingStage" class="absolute bottom-4 text-2xl text-white">
                  {{ $t('videoInterview.desktop.questions.breathe') }}
                </p>
              </div>

              <VideoInterviewRecordingOverlay
                v-if="mobileRecordingStage && currentQuestion"
                :stage="mobileRecordingStage"
                :question-number="currentQuestionIndex + 1"
                :question-count="questions?.length ?? 0"
                :question-text="currentQuestion.question_text"
                :answer-time-left="answerTime"
                :answer-time-total="currentQuestion.questionAnswerTime"
                :stop-lock-seconds="ENABLE_STOP_RECORDING"
                :can-stop="enableStopRecording"
                :redo-seconds-left="redoCountdownTime"
                :number-of-redo="currentQuestion.numberOfRedo"
                :is-last-question="currentQuestionIndex === (questions?.length ?? 0) - 1"
                :saving="savingQuestion"
                @stop="stopRecordingSession"
                @continue="saveQuestion()"
                @redo="repeatQuestion"
              />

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
                <template v-if="isLgScreen">
                  <div class="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                    <div class="ml-1 h-0 w-0 border-y-[14px] border-l-[20px] border-y-transparent border-l-white" />
                  </div>
                  <p class="text-lg font-semibold">{{ $t('videoInterview.desktop.questions.tapToPlay') }}</p>
                </template>
                <template v-else>
                  <span class="flex size-16 items-center justify-center rounded-full bg-white">
                    <BaseIcon class="ml-0.5 text-xl text-gray-950 ph-play-fill" />
                  </span>
                  <span class="text-base font-bold">{{ $t('videoInterview.question.playQuestion') }}</span>
                  <span v-if="questionProgress" class="-mt-2 text-[13px] text-white/80">
                    {{ $t('videoInterview.question.videoLength', { time: formatClock(questionProgress.total) }) }}
                  </span>
                </template>
              </button>
            </div>

            <VideoInterviewQuestionPanelMobile
              v-if="mobileQuestionScreen && currentQuestion"
              :question-text="currentQuestion.question_text"
              :answer-time="currentQuestion.questionAnswerTime"
              :number-of-redo="currentQuestion.numberOfRedo"
              :seconds-until-auto-start="secondsUntilAutoStart"
              :autoplay-blocked="needsManualPlay && hasQuestionVideo"
              @start="start"
            />

            <div v-if="isLgScreen" class="relative col-span-12 p-10 lg:col-span-5">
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
                  <p class="mb-6 text-xl">
                    {{ $t('videoInterview.desktop.questions.question', { n: currentQuestionIndex + 1 }) }}
                  </p>
                  <p v-if="!redoCountdown.isRunning.value" class="text-2xl font-semibold">
                    {{ currentQuestion.question_text }}
                  </p>
                  <div v-if="redoCountdown.isRunning.value" class="">
                    <p class="mb-6 text-2xl font-semibold">
                      {{
                        currentQuestion.numberOfRedo > 1
                          ? $t('videoInterview.desktop.questions.satisfied')
                          : $t('videoInterview.desktop.questions.recordingDone')
                      }}
                    </p>
                    <p v-if="redoCountdown.isRunning.value" class="text-2xl text-secondary-500">
                      {{ timerFormat(redoCountdownTime) }}
                    </p>
                    <p class="mt-5">{{ $t('videoInterview.desktop.questions.doingGreat') }}</p>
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
                          ? $t('videoInterview.desktop.questions.redosLeft', currentQuestion.numberOfRedo - 1)
                          : $t('videoInterview.desktop.questions.redo')
                      }}
                    </BaseButton>

                    <BaseButton severity="secondary" @click="saveQuestion()">
                      {{
                        currentQuestionIndex === questions?.length
                          ? $t('videoInterview.review.finish')
                          : $t('videoInterview.desktop.questions.continue')
                      }}
                    </BaseButton>
                  </div>
                  <div v-if="!redoCountdown.isRunning.value">
                    <BaseButton
                      v-if="!recorder?.isRecording && !answerCountdown.isRunning.value && !savingQuestion"
                      @click="start()"
                    >
                      {{ $t('videoInterview.desktop.questions.startRecording') }}
                    </BaseButton>
                    <BaseButton
                      v-if="recorder?.isRecording && !answerCountdown.isRunning.value"
                      :disabled="!enableStopRecording"
                      @click="stopRecordingSession"
                    >
                      {{ $t('videoInterview.recording.stop') }}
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
    <VideoInterviewNextQuestionPrompt
      :visible="Boolean(nextQuestionPrompt && currentQuestion)"
      :answer-number="currentQuestionIndex"
      :question-number="currentQuestionIndex + 1"
      :question-count="questions?.length ?? 0"
      :answer-time="currentQuestion?.questionAnswerTime ?? ANSWERTIME"
      :has-video="hasQuestionVideo"
      :preparing="nextQuestionPrompt === 'preparing'"
      @continue="continueToNextQuestion"
    />
  </div>
</template>

<script setup lang="ts">
import axios, { type AxiosProgressEvent } from 'axios'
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
  cancelPostVideoWait()
  // console.log(questionTime.value)
}

const questionTime = ref(QUESTIONTIME)
const questionTimeElapsed = ref(0)
// The view time (questionTime) is the recruiter's setting and decides when recording starts on its own. It is
// measured on a clock that startQuestion back-dates to when the question video started playing, so the
// tracking call's latency is not added on top of it.
let questionClockStart = 0
const viewTimeElapsed = () => (performance.now() - questionClockStart) / 1000
const questionTimer = createInterval(() => {
  questionTimeElapsed.value = viewTimeElapsed()
  // Once the question video has ended, the 2-s post-video wait decides, not the view time.
  if (postVideoDeadline.value !== undefined) return
  if (awaitingVideoStart.value) return
  // A non-positive view time never auto-starts (as with the old `===` check); `>=` keeps re-checking after a
  // deferral below.
  if (!(questionTime.value > 0) || questionTimeElapsed.value < questionTime.value) return
  // A text-only question follows the view time exactly; only a recruiter's own video is waited for.
  if (answerCountdown.isRunning.value || (!isTextOnlyQuestion.value && questionVideoStillPlaying())) return
  beginAnswerCountdown()
}, OneSecondInterval)

// Per-question video state, reset whenever a question's video is (re)loaded (resetQuestionVideoState).
// When the question video first started playing; undefined while it has not played (autoplay blocked, loading).
let questionVideoStartedAt: number | undefined
// When it ended; undefined until then.
let questionVideoEndedAt: number | undefined
const resetQuestionVideoState = () => {
  questionVideoStartedAt = undefined
  questionVideoEndedAt = undefined
}

// When the question video ends (autoplayed or started with the tap-to-play button) and the candidate has not
// tapped "Record now", the countdown to recording starts this long after the end, whatever is left of the
// view time.
const POST_VIDEO_WAIT_MS = 1000
// performance.now() at which the post-video wait ends; undefined while none is running.
const postVideoDeadline = ref<number>()
let postVideoTimeout: ReturnType<typeof setTimeout> | undefined
const cancelPostVideoWait = () => {
  clearTimeout(postVideoTimeout)
  postVideoDeadline.value = undefined
}
const startPostVideoWait = (endedAt: number) => {
  cancelPostVideoWait()
  const deadline = endedAt + POST_VIDEO_WAIT_MS
  postVideoDeadline.value = deadline
  postVideoTimeout = setTimeout(
    () => {
      // Until the tracking call is back there is no question timer yet: keep the wait (the hint holds at 0:01);
      // startQuestion calls afterQuestionVideoEnded again then, and the overdue wait ends at once.
      if (!questionTimer.isRunning.value && !answerUnderway()) return
      postVideoDeadline.value = undefined
      if (!answerUnderway()) beginAnswerCountdown()
    },
    Math.max(0, deadline - performance.now()),
  )
}

// A question video that loaded slowly can still be playing when the view time is up; stopping it then cut
// off the end of the question. So the timer waits for it (onQuestionVideoEnded finishes the job), and only
// cuts it off once it has been paused or has made no progress for VIDEO_STALL_TICKS seconds, so a dead stream
// cannot hold the interview.
const VIDEO_STALL_TICKS = 3
let videoStallTicks = 0
let lastVideoPosition = -1
const questionVideoStillPlaying = () => {
  const el = questionVideo.value
  if (!el || el.paused || el.ended) return false
  videoStallTicks = el.currentTime > lastVideoPosition ? 0 : videoStallTicks + 1
  lastVideoPosition = el.currentTime
  return videoStallTicks < VIDEO_STALL_TICKS
}

// The question phase is over: the 5-s countdown, then recording.
const beginAnswerCountdown = () => {
  stopAllRunningTimers()
  questionVideo.value?.pause()
  answerCountdown.start()
}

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

// Between questions (after an answer is saved, before the next question starts). The answer upload removes the
// question grid, so the next question gets a brand-new <video> whose play() would run seconds after the last tap;
// iOS WebKit rejects that (needsManualPlay). Instead the next question is put on screen with its video loaded but
// not playing, behind VideoInterviewNextQuestionPrompt, and its Continue tap plays it. 'preparing' while
// startQuestion's tracking call (the answer's new upload link) is in flight, 'ready' once it is back.
const nextQuestionPrompt = ref<'preparing' | 'ready'>()

// Continue on the between-questions prompt.
const continueToNextQuestion = () => {
  if (nextQuestionPrompt.value !== 'ready') return
  nextQuestionPrompt.value = undefined
  const el = questionVideo.value
  if (el && hasQuestionVideo.value) {
    // play() has to be called synchronously inside the tap for iOS to count it as the user's gesture —
    // no await before this line. If the device still refuses (e.g. Low Power Mode), the existing tap-to-play
    // button takes over, as before.
    el.play()
      .then(() => (needsManualPlay.value = false))
      .catch(e => {
        if (e instanceof DOMException && e.name === 'NotAllowedError') needsManualPlay.value = true
        else console.warn('Question video play failed', e)
      })
  }
  beginQuestionPhase()
}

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
// playback. While that overlay waits on a phone, recording does not start by itself (awaitingVideoStart).
// From loading a question's video until this autoplay attempt settles: it is not known yet whether the
// candidate will have to tap play (on iOS the answer can take the full 3-s wait below).
const autoplayPending = ref(false)
watch(
  () => currentQuestion.value?.question_no,
  async questionNo => {
    if (!questionNo) return
    await nextTick()
    const el = questionVideo.value
    if (!el) return
    autoplayPending.value = true
    try {
      // Pick up the new :src and wait until the element has enough data to start —
      // otherwise play() can resolve while the frame stays frozen on a half-loaded buffer.
      resetQuestionVideoState()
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
      // "Record now" may have been tapped while the video was still loading; it would otherwise play, hidden
      // but audible, over the countdown and into the recording.
      if (answerUnderway()) return
      // Between questions the prompt's Continue tap plays the video (continueToNextQuestion). Playing it here
      // would start the question behind the prompt where autoplay is allowed, and is blocked on iOS anyway.
      if (nextQuestionPrompt.value) return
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
    } finally {
      autoplayPending.value = false
    }
  },
)

// Phones only: while the question video waits for the candidate to tap play (or it is not known yet whether
// it will), recording does not start by itself — the candidate plays the video (then POST_VIDEO_WAIT_MS after
// its end applies) or taps "Record without video". Desktop keeps the view-time auto-start.
const awaitingVideoStart = computed(
  () =>
    !isLgScreen.value &&
    hasQuestionVideo.value &&
    !questionVideoPlaying.value &&
    (needsManualPlay.value || autoplayPending.value),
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
      showWarning({ message: t('videoInterview.desktop.questions.noQuestions') })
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
  recorder.value?.startStream()
  // Between questions the question phase starts with the prompt's Continue tap, not here.
  if (nextQuestionPrompt.value) {
    // Only for the desktop timer pill behind the prompt; beginQuestionPhase sets it again.
    questionTime.value = currentQuestion.value.vidDuration
    nextQuestionPrompt.value = 'ready'
    return
  }
  beginQuestionPhase()
}

// The question phase proper: view-time clock and auto-start. Runs once the question's tracking call is back
// (startQuestion), or with the Continue tap of the between-questions prompt (continueToNextQuestion).
const beginQuestionPhase = () => {
  if (!currentQuestion.value) return
  // "Record now" works while the tracking call is still in flight. A question timer started after that would
  // expire mid-answer and restart the countdown, and with it the recorder, under the candidate.
  if (answerUnderway()) return
  const { vidDuration, questionAnswerTime } = currentQuestion.value
  questionTime.value = vidDuration // If video question then use video duration else use the viewTime.
  answerTime.value = questionAnswerTime
  videoStallTicks = 0
  lastVideoPosition = -1
  // The view time runs from when the question video started playing, not from this call's return (two calls
  // before the first question): counting from here added the call latency as a frozen last frame. A video
  // that has not played yet (autoplay blocked, still loading) starts the clock now, as before.
  const now = performance.now()
  questionClockStart = Math.min(now, questionVideoStartedAt ?? now)
  questionTimeElapsed.value = viewTimeElapsed()
  questionTimer.start()
  // The question video can end while the tracking call is still in flight.
  if (questionVideo.value?.ended) afterQuestionVideoEnded()

  // this.$emit('activeQuestion', question_no)
}

// Countdown, recording, review or saving: this question's answer is already under way.
const answerUnderway = () =>
  answerCountdown.isRunning.value ||
  answerTimer.isRunning.value ||
  redoCountdown.isRunning.value ||
  savingQuestion.value ||
  Boolean(recorder.value?.isRecording)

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

const downloadAnswer = async (url: string, onProgress?: (fraction: number) => void) => {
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
      if (progressEvent.total) onProgress?.(progressEvent.loaded / progressEvent.total)
    },
  })
}

const downloadAllAnswerVideos = async () => {
  const uploadedQuestions = interviewTrackingData.value.questionTrackRA.filter(question => question.uploaded)
  isRecordingDone.value = true
  // Overall progress = average of each answer's download fraction. (It used to add every progress event's
  // cumulative ratio, so the bar hit 100 % after a few events while the downloads were still running.)
  const fractions = uploadedQuestions.map(() => 0)
  const reportProgress = (index: number, fraction: number) => {
    fractions[index] = Math.min(1, fraction)
    const total = fractions.reduce((sum, value) => sum + value, 0)
    answerDownloadProgress.value = Math.round((total / Math.max(1, fractions.length)) * 100)
  }
  //Download all answer videos before moving to trimming screen.
  const questionsToBeDownloaded = uploadedQuestions.map(async (question, index) => {
    const blob = (await downloadAnswer(question.accessLink, fraction => reportProgress(index, fraction))).data
    reportProgress(index, 1)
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
      title: t('global.toasts.error'),
      message: t('videoInterview.desktop.questions.trimmingError'),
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

// Below the lg breakpoint the stacked layout pushes the question and the stop button under the camera
// (candidates had to scroll while recording), so countdown → recording → review run in a full-screen
// layer instead: the camera container is pinned to the viewport and VideoInterviewRecordingOverlay draws
// the controls. Desktop keeps the side-by-side layout untouched.
const isLgScreen = useMediaQuery('(min-width: 1024px)')
const mobileRecordingStage = computed<'countdown' | 'recording' | 'review' | undefined>(() => {
  // Only while the recording grid is on screen (upload / done screens replace it).
  if (isLgScreen.value || answerUploading.value || isRecordingDone.value) return undefined
  if (answerCountdown.isRunning.value) return 'countdown'
  // The recorder keeps running during the redo countdown, so review is checked before recording.
  if (redoCountdown.isRunning.value || savingQuestion.value) return 'review'
  if (recorder.value?.isRecording) return 'recording'
  return undefined
})

// Mobile question screen (06 / 06b): the question video becomes a card with a small live self-view, and
// VideoInterviewQuestionPanelMobile shows the question text, answer time, attempts and the record button.
// The card itself also carries the tap-to-play button when the device blocks autoplay.
const mobileGrid = computed(() => !isLgScreen.value && !answerUploading.value && !isRecordingDone.value)
// Phones drop the white card for every step here (question grid, upload screen 09, "done" screen): each
// mobile screen draws its own surfaces.
const mobileBareCard = computed(() => !isLgScreen.value)
// "Als Nächstes" on the mobile upload screen; undefined after the last answer (trimming comes next).
const nextQuestionInfo = computed(() => {
  const next = questions.value?.[currentQuestionIndex.value + 1]
  return next ? { number: currentQuestionIndex.value + 2, answerTime: next.questionAnswerTime } : undefined
})
const mobileQuestionScreen = computed(
  () => mobileGrid.value && !mobileRecordingStage.value && Boolean(currentQuestion.value),
)
const hasQuestionVideo = computed(() =>
  Boolean(currentQuestion.value?.video_path || currentQuestion.value?.question_text_path),
)
// No recruiter video: the backend's text video (question_text_path) only renders the question text, and its
// file is a few seconds long. How long such a question is shown is the recruiter's view time (vidDuration),
// so its end does not start recording, and the mobile card shows the view time instead of the file length.
const isTextOnlyQuestion = computed(() =>
  Boolean(currentQuestion.value && !currentQuestion.value.video_path && currentQuestion.value.question_text_path),
)
// Real length and position of the question video, for the mobile card of a recruiter's video. Not
// `vidDuration`: that is the backend's questionViewTime (default 30 s, jobcodeStore.setQuestionInfo), which
// drives the auto-start, and is what a text-only question shows instead (questionProgress).
const questionVideoTime = ref(0)
const questionVideoDuration = ref<number>()
const questionVideoRatio = ref<number>()
const onQuestionVideoMetadata = (event: Event) => {
  const video = event.target as HTMLVideoElement
  const { duration } = video
  questionVideoDuration.value = Number.isFinite(duration) && duration > 0 ? duration : undefined
  questionVideoTime.value = 0
  questionVideoRatio.value = videoAspectRatio(video)
}
// Position and length on the mobile card's progress bar (and the tap-to-play length): the real video for a
// recruiter's video, the view-time clock for a text-only question. Undefined while the length is not known.
const questionProgress = computed(() => {
  if (isTextOnlyQuestion.value) {
    const total = currentQuestion.value?.vidDuration
    if (!total || total <= 0) return undefined
    // The clock only runs during the question phase (questionTimer); floored so the bar never reads the full
    // length while a fraction of a second is still left.
    const time = questionTimer.isRunning.value ? Math.min(Math.floor(questionTimeElapsed.value), total) : 0
    return { time, total }
  }
  const total = questionVideoDuration.value
  return total ? { time: questionVideoTime.value, total } : undefined
})
const onQuestionVideoTime = (event: Event) => {
  questionVideoTime.value = (event.target as HTMLVideoElement).currentTime
}
// Playing from `playing` until `pause` (which also fires when it ends); buffering keeps it true.
const questionVideoPlaying = ref(false)
const onQuestionVideoEmptied = () => {
  questionVideoDuration.value = undefined
  questionVideoPlaying.value = false
}

const onQuestionVideoPlaying = () => {
  questionVideoPlaying.value = true
  const firstPlay = questionVideoStartedAt === undefined
  questionVideoStartedAt ??= performance.now()
  // Phones hold the auto-start while a question's video waits for the play tap (awaitingVideoStart), but the
  // view-time clock keeps running. For a text-only question the view time is all the candidate gets to read
  // it, so a first play after the question phase began starts that clock afresh instead of cutting it short.
  if (
    firstPlay &&
    isTextOnlyQuestion.value &&
    !isLgScreen.value &&
    questionTimer.isRunning.value &&
    !answerUnderway()
  ) {
    questionClockStart = questionVideoStartedAt
    questionTimeElapsed.value = 0
  }
}

const onQuestionVideoEnded = () => {
  // A text-only question stays on the text's last frame until its view time is up (questionTimer).
  if (isTextOnlyQuestion.value) return
  questionVideoEndedAt = performance.now()
  afterQuestionVideoEnded()
}

// Recording's countdown starts POST_VIDEO_WAIT_MS after the end, autoplayed or tap-to-play. Also called by
// startQuestion when the video ended while its tracking call was in flight (the timer only runs once the call
// is back), and it finishes the wait for a video that was still playing when the view time ran out
// (questionVideoStillPlaying).
const afterQuestionVideoEnded = () => {
  if (questionVideoEndedAt === undefined || answerUnderway()) return
  startPostVideoWait(questionVideoEndedAt)
}

// Refreshes the hint while the post-video wait runs (no other reactive value changes then).
const postVideoNow = useTimestamp({ interval: 250, controls: false })

// When the countdown to recording begins on its own, for the hint and the desktop timer pill.
const secondsUntilAutoStart = computed(() => {
  if (postVideoDeadline.value !== undefined) {
    // performance.now() and Date.now() differ in origin; postVideoNow only drives re-evaluation.
    void postVideoNow.value
    return Math.max(1, Math.ceil((postVideoDeadline.value - performance.now()) / 1000))
  }
  // Phone waiting for the play tap: nothing starts by itself (the hint then only asks for the tap).
  if (awaitingVideoStart.value) return undefined
  // A playing question video: its end plus the post-video wait.
  const videoLeft =
    !isTextOnlyQuestion.value && questionVideoPlaying.value && questionVideoDuration.value
      ? questionVideoDuration.value - questionVideoTime.value
      : 0
  if (videoLeft > 0) return Math.ceil(videoLeft + POST_VIDEO_WAIT_MS / 1000)
  // Otherwise the view time (a text-only question, a question without a video, or a video that has not played).
  const left = questionTimer.isRunning.value ? questionTime.value - questionTimeElapsed.value : undefined
  // Rounded up: "0:00" while a fraction of a second is left would read as stuck.
  return left !== undefined && left > 0 ? Math.ceil(left) : undefined
})

// The question video is for the question phase only. `savingQuestion` matters on its own: saveRecording()
// flips recorder.isRecording off as soon as it starts stopping the recorder, which used to bring the paused
// question video back, full-screen behind the review sheet, until the upload screen took over.
const questionVideoVisible = computed(
  () =>
    Boolean(currentQuestion.value) &&
    !recorder.value?.isRecording &&
    !savingQuestion.value &&
    !redoCountdown.isRunning.value &&
    !answerCountdown.isRunning.value &&
    (isLgScreen.value || hasQuestionVideo.value),
)

const cameraContainerClass = computed(() => {
  if (mobileRecordingStage.value) return 'fixed inset-0 z-40 bg-black'
  if (mobileQuestionScreen.value)
    return 'relative mx-5 max-h-[min(250px,34svh)] shrink-0 rounded-2xl bg-surface-900 supports-[not(aspect-ratio:1)]:h-[200px]'
  return 'relative'
})

// The mobile card takes the question video's shape (16:9 until its metadata arrives), so object-contain has
// nothing to letterbox; a fixed height on a phone-wide card left dark bands above and below a 16:9 video.
// It stays full width because the self-view sits in its corner, so only a video taller than the height
// cap (portrait) still shows bars, at its sides.
const cameraContainerStyle = computed(() =>
  mobileQuestionScreen.value
    ? { aspectRatio: String((hasQuestionVideo.value && questionVideoRatio.value) || 16 / 9) }
    : undefined,
)

const recorderSlotClass = computed(() => {
  // Full-screen layer: a camera with no frame to show (e.g. once the recorder is stopped to save the answer)
  // shows black there, not the preview's orange background.
  if (mobileRecordingStage.value) return 'contents [&_video]:!bg-black'
  if (!mobileQuestionScreen.value) return 'contents'
  const base = 'absolute overflow-hidden [&_video]:!min-h-0 [&_video]:!rounded-none'
  // No question video (text-only question): the live camera fills the card instead.
  return hasQuestionVideo.value
    ? `${base} right-3 top-3 z-20 h-24 w-[72px] rounded-xl ring-2 ring-white/80`
    : `${base} inset-0`
})

// Keep the page behind the full-screen layer still; on iOS a stray swipe would otherwise scroll it and
// collapse/expand Safari's bars mid-recording.
const pageScrollLocked = useScrollLock(document.body)
watch(mobileRecordingStage, stage => (pageScrollLocked.value = Boolean(stage)))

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
          title: t('global.toasts.uploadFailed'),
          message: t('videoInterview.desktop.questions.uploadFailed'),
          acceptBtnLabel: t('global.buttons.reupload'),
          rejectBtnLabel: t('global.buttons.cancel'),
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
    // Set before startQuestion swaps the question in, so the new video renders without autoplay. The previous
    // question's tap-to-play state must not carry over; the Continue tap decides it afresh.
    nextQuestionPrompt.value = 'preparing'
    needsManualPlay.value = false
    startQuestion()
  } else {
    downloadAllAnswerVideos()
  }
}

const repeatQuestion = async () => {
  stopAllRunningTimers()
  recorder.value?.stopRecording()
  resetQuestionVideoState()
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
  pageScrollLocked.value = false
})
</script>
