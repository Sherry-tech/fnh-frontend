<template>
  <!-- Mobile question screen under the question-video card (screens 06 / 06b). questions.vue renders it below
       lg while a question is shown; countdown, recording and review run in VideoInterviewRecordingOverlay. -->
  <div class="flex flex-1 flex-col px-5">
    <p v-if="questionText" class="pt-3.5 text-[19px] font-bold leading-[26px] text-surface-900">
      {{ questionText }}
    </p>

    <div class="mt-3 flex flex-wrap gap-2">
      <span :class="CHIP">
        <BaseIcon class="text-[10px] ph-clock-bold" />
        {{ t('videoInterview.question.answerTime', { time: formatClock(answerTime) }) }}
      </span>
      <span :class="CHIP">
        <BaseIcon class="text-[10px] ph-arrow-counter-clockwise-bold" />
        {{ attemptsLabel }}
      </span>
    </div>

    <!-- Sticky: when a long question pushes the page past the viewport, the action stays reachable. -->
    <div class="sticky bottom-0 mt-auto bg-surface-100 pb-5 pt-3">
      <p class="mb-2.5 text-center text-sm leading-5 text-surface-600">{{ hint }}</p>
      <button type="button" :class="autoplayBlocked ? OUTLINE_BUTTON : PRIMARY_BUTTON" @click="emit('start')">
        <span class="size-3 rounded-full bg-red-600 ring-2 ring-white" aria-hidden="true" />
        {{ autoplayBlocked ? t('videoInterview.question.recordWithoutVideo') : t('videoInterview.question.recordNow') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  questionText?: string
  /** Recruiter-configured answer time, in seconds. */
  answerTime: number
  /** Same semantics as Question.numberOfRedo: -1 = unlimited, n = n tries in total (n - 1 redos). */
  numberOfRedo: number
  /** Seconds until the countdown to recording begins; undefined when nothing starts automatically. */
  secondsUntilAutoStart?: number
  /** The device blocked autoplay of the question video; the video card shows a play button instead. */
  autoplayBlocked: boolean
}>()

const emit = defineEmits<{ start: [] }>()
const { t } = useI18n()

const CHIP =
  'flex h-[30px] items-center gap-1.5 rounded-full border border-surface-200 bg-white px-2.5 text-[13px] font-bold text-secondary-700'
// Orange fill with a label colour picked for contrast (useCIStyle sets --primary-contrast-color).
const PRIMARY_BUTTON =
  'flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary-500 text-[17px] font-bold text-[color:var(--primary-contrast-color,#111827)] transition-colors active:bg-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600'
const OUTLINE_BUTTON =
  'flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border-[1.5px] border-secondary-600 bg-white text-[17px] font-bold text-secondary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600'

const attemptsLabel = computed(() => {
  if (props.numberOfRedo === -1) return t('videoInterview.question.attemptsUnlimited')
  if (props.numberOfRedo > 1) return t('videoInterview.question.attemptsLeft', props.numberOfRedo - 1)
  return t('videoInterview.question.singleAttempt')
})

// The hint says when recording starts by itself, so it never surprises anyone. While the play button waits
// for a tap, questions.vue starts nothing on phones (awaitingVideoStart), so secondsUntilAutoStart is
// undefined and the blocked hint only asks for the tap.
const hint = computed(() => {
  const time = props.secondsUntilAutoStart === undefined ? undefined : formatClock(props.secondsUntilAutoStart)
  if (props.autoplayBlocked) {
    return time ? t('videoInterview.question.blocked', { time }) : t('videoInterview.question.blockedNoTimer')
  }
  return time ? t('videoInterview.question.autoStart', { time }) : t('videoInterview.question.readyHint')
})
</script>
