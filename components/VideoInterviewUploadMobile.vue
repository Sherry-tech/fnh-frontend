<template>
  <!-- Mobile "between questions" screen (09): questions.vue shows it below lg while an answer uploads;
       desktop keeps VideoInterviewAnswerUploading. Calm progress, a reminder to keep the page open (screen
       lock can kill the upload), and what comes next. -->
  <div class="flex min-h-[calc(100dvh-6.5rem)] flex-col px-5 pb-5 text-surface-900">
    <p class="text-[15px] font-bold leading-5">
      {{ t('videoInterview.question.questionOf', { current: answerNumber, total: questionCount }) }}
    </p>
    <div class="mt-2 flex gap-1" aria-hidden="true">
      <span
        v-for="index in questionCount"
        :key="index"
        class="h-1 flex-1 rounded-full"
        :class="index <= answerNumber ? 'bg-secondary-500' : 'bg-surface-300'"
      />
    </div>

    <div class="flex flex-1 flex-col items-center justify-center py-8 text-center">
      <span class="flex size-16 items-center justify-center rounded-[18px] bg-secondary-50" aria-hidden="true">
        <BaseIcon class="text-xl text-secondary-600 ph-cloud-arrow-up" />
      </span>
      <h1 class="mt-4 text-2xl font-bold leading-[30px]">
        {{ t('videoInterview.upload.title', { n: answerNumber }) }}
      </h1>
      <p class="mt-2 text-base leading-6 text-surface-600">{{ t('videoInterview.upload.keepOpen') }}</p>
      <div
        class="mt-6 h-2 w-full max-w-[300px] overflow-hidden rounded-full bg-surface-200"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="clampedProgress"
        :aria-label="t('videoInterview.upload.title', { n: answerNumber })"
      >
        <div
          class="h-full rounded-full bg-secondary-500 transition-[width] duration-300"
          :style="{ width: `${clampedProgress}%` }"
        />
      </div>
      <p class="mt-2 text-sm font-bold tabular-nums text-secondary-700">{{ percentLabel }}</p>
    </div>

    <div class="rounded-2xl bg-white p-4">
      <p class="text-xs font-bold uppercase tracking-[0.08em] text-surface-600">
        {{ t('videoInterview.upload.next') }}
      </p>
      <p class="mt-1 text-[17px] font-bold leading-6">
        {{
          next
            ? t('videoInterview.question.questionOf', { current: next.number, total: questionCount })
            : t('videoInterview.upload.nextTrim')
        }}
      </p>
      <span
        v-if="next"
        class="mt-2.5 inline-flex h-[30px] items-center gap-1.5 rounded-full bg-surface-100 px-2.5 text-[13px] font-bold text-secondary-700"
      >
        <BaseIcon class="text-[10px] ph-clock-bold" />
        {{ t('videoInterview.question.answerTime', { time: formatClock(next.answerTime) }) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  /** 1-based number of the answer being uploaded. */
  answerNumber: number
  questionCount: number
  /** Upload progress, 0–100. */
  progress: number
  /** The question after this one; undefined after the last answer (trimming comes next). */
  next?: { number: number; answerTime: number }
}>()

const { t, locale } = useI18n()

const clampedProgress = computed(() => Math.max(0, Math.min(100, Math.round(props.progress || 0))))
const percentLabel = computed(() =>
  new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 0 }).format(
    clampedProgress.value / 100,
  ),
)
</script>
