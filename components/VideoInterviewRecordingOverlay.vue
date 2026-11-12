<template>
  <!-- Mobile-only recording layer (questions.vue renders it below the lg breakpoint, while the camera
       container is pinned full-screen). Keeps the question, the time left and the stop control inside
       the visible Safari viewport, so nothing has to be scrolled to while recording. -->
  <div class="pointer-events-none absolute inset-0 z-30 text-white">
    <div class="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
      <div
        v-if="stage === 'recording'"
        class="flex h-[34px] items-center gap-2 rounded-full px-3"
        :class="isEnding ? 'bg-amber-400 text-gray-950' : 'bg-black/60 text-white'"
      >
        <span class="size-2.5 rounded-full bg-red-600 ring-2 ring-white/90" aria-hidden="true" />
        <span class="text-xs font-black tracking-[0.08em]">{{ $t('videoInterview.recording.rec') }}</span>
        <i18n-t keypath="videoInterview.recording.timeLeft" tag="span" class="text-sm font-bold">
          <template #time>
            <span class="text-base font-black tabular-nums">{{ formatClock(answerTimeLeft) }}</span>
          </template>
        </i18n-t>
      </div>
      <span v-else />
      <p class="flex h-[34px] items-center rounded-full bg-black/60 px-3 text-[13px] font-bold">
        {{ $t('videoInterview.recording.questionOf', { current: questionNumber, total: questionCount }) }}
      </p>
    </div>

    <div
      v-if="stage === 'recording'"
      class="absolute inset-x-4 top-[56px] h-1 overflow-hidden rounded-full bg-white/30"
      aria-hidden="true"
    >
      <div
        class="h-full transition-[width] duration-1000 ease-linear"
        :class="isEnding ? 'bg-amber-400' : 'bg-white'"
        :style="{ width: `${elapsedPercent}%` }"
      />
    </div>

    <div
      class="pointer-events-auto absolute inset-x-0 bottom-0 rounded-t-[20px] bg-[rgba(12,17,19,0.86)] px-5 pb-[max(18px,env(safe-area-inset-bottom))] pt-2"
    >
      <template v-if="stage !== 'review'">
        <div class="flex min-h-11 items-center justify-between">
          <p class="text-xs font-black uppercase tracking-[0.08em] text-white/80">
            {{ $t('videoInterview.recording.questionLabel', { n: questionNumber }) }}
          </p>
          <button
            v-if="questionText"
            type="button"
            class="-mr-1 flex h-11 items-center gap-1 px-1 text-[13px] font-bold"
            :aria-expanded="showQuestion"
            @click="showQuestion = !showQuestion"
          >
            {{
              showQuestion ? $t('videoInterview.recording.hideQuestion') : $t('videoInterview.recording.showQuestion')
            }}
            <BaseIcon class="text-xs transition-transform ph-caret-down" :class="{ 'rotate-180': !showQuestion }" />
          </button>
        </div>
        <p v-if="questionText && showQuestion" class="max-h-[30dvh] overflow-y-auto text-[17px] font-bold leading-6">
          {{ questionText }}
        </p>

        <div class="mt-3.5 flex min-h-[102px] flex-col items-center justify-center gap-1.5">
          <template v-if="stage === 'recording'">
            <button
              type="button"
              class="relative size-[76px] rounded-full disabled:cursor-not-allowed"
              :disabled="!canStop"
              :aria-label="$t('videoInterview.recording.stop')"
              @click="emit('stop')"
            >
              <svg class="absolute inset-0 size-full -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
                <circle cx="38" cy="38" r="34" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="4" />
                <circle
                  cx="38"
                  cy="38"
                  r="34"
                  fill="none"
                  stroke="#ffffff"
                  stroke-width="4"
                  stroke-linecap="round"
                  :stroke-dasharray="RING_LENGTH"
                  :stroke-dashoffset="ringOffset"
                  :opacity="ringOffset >= RING_LENGTH ? 0 : 1"
                  class="transition-[stroke-dashoffset] duration-1000 ease-linear"
                />
              </svg>
              <span
                class="absolute left-[23px] top-[23px] size-[30px] rounded-lg bg-red-600"
                :class="{ 'opacity-40': !canStop }"
              />
            </button>
            <p class="text-sm font-bold">
              {{
                canStop
                  ? $t('videoInterview.recording.stopAnswer')
                  : $t('videoInterview.recording.stopLocked', { time: formatClock(stopLockSeconds) })
              }}
            </p>
          </template>
          <p v-else class="text-lg font-bold">{{ $t('videoInterview.recording.breathe') }}</p>
        </div>
      </template>

      <template v-else>
        <p class="pt-3 text-xl font-black leading-7">
          {{ canRedo ? $t('videoInterview.review.satisfied') : $t('videoInterview.review.done') }}
        </p>
        <!-- Not while saving: the countdown has stopped (and been reset to its full length) by then.
             `invisible` keeps the line's height so the sheet does not jump. -->
        <p class="mt-1 text-sm text-white/80" :class="{ invisible: saving }">
          {{ $t('videoInterview.review.autoContinue', { time: formatClock(redoSecondsLeft) }) }}
        </p>
        <div class="mt-4 flex flex-col gap-2">
          <button
            type="button"
            class="flex h-[52px] items-center justify-center gap-2 rounded-xl bg-white text-[17px] font-black text-gray-950 disabled:opacity-70"
            :disabled="saving"
            @click="emit('continue')"
          >
            <BaseIcon v-if="saving" class="animate-spin text-sm prime-spinner" />
            {{
              isLastQuestion
                ? $t('videoInterview.review.finish')
                : $t('videoInterview.review.next', { n: questionNumber + 1 })
            }}
          </button>
          <button
            v-if="canRedo"
            type="button"
            class="flex h-[52px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/80 text-base font-bold text-white disabled:opacity-50"
            :disabled="saving"
            @click="emit('redo')"
          >
            <BaseIcon class="text-sm ph-arrow-counter-clockwise" />
            {{
              numberOfRedo === -1 ? $t('videoInterview.review.redo') : $t('videoInterview.review.redosLeft', redosLeft)
            }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  stage: 'countdown' | 'recording' | 'review'
  questionNumber: number
  questionCount: number
  questionText?: string
  /** Seconds left in the answer (counts down, like `answerTime` in questions.vue). */
  answerTimeLeft: number
  /** The recruiter-configured answer time for this question, in seconds. */
  answerTimeTotal: number
  /** Seconds after which stopping is allowed (ENABLE_STOP_RECORDING). */
  stopLockSeconds: number
  canStop: boolean
  /** Seconds left before the review screen continues on its own. */
  redoSecondsLeft: number
  /** Same semantics as Question.numberOfRedo: -1 = unlimited, n > 1 = n - 1 redos left. */
  numberOfRedo: number
  isLastQuestion: boolean
  saving: boolean
}>()

const emit = defineEmits<{
  stop: []
  continue: []
  redo: []
}>()

const RING_LENGTH = 2 * Math.PI * 34
const ENDING_SECONDS = 10

const showQuestion = ref(true)
// A new question always starts with its text visible.
watch(
  () => props.questionNumber,
  () => (showQuestion.value = true),
)

const elapsedSeconds = computed(() => Math.max(0, props.answerTimeTotal - props.answerTimeLeft))

const elapsedPercent = computed(() =>
  props.answerTimeTotal > 0 ? Math.min(100, (elapsedSeconds.value / props.answerTimeTotal) * 100) : 0,
)

const isEnding = computed(() => props.answerTimeLeft <= ENDING_SECONDS)

// The ring fills while stopping is still locked, then stays closed.
const ringOffset = computed(() => {
  if (props.canStop || props.stopLockSeconds <= 0) return 0
  return RING_LENGTH * (1 - Math.min(1, elapsedSeconds.value / props.stopLockSeconds))
})

const canRedo = computed(() => props.numberOfRedo > 1 || props.numberOfRedo === -1)
const redosLeft = computed(() => props.numberOfRedo - 1)
</script>
