<template>
  <!-- Between questions (questions.vue, every screen size): the next question is already on screen behind this
       prompt, its video loaded but not playing. The Continue tap is the user gesture iOS needs to play it with
       sound — questions.vue calls play() inside this click, so the emit must stay synchronous (no await before
       it). Not closable: the interview only goes on through Continue. -->
  <BaseDialog
    :visible="visible"
    modal
    :closable="false"
    :close-on-escape="false"
    :draggable="false"
    class="w-full sm:w-[440px]"
  >
    <template #container>
      <div class="flex flex-col items-center px-6 pb-6 pt-7 text-center text-surface-900">
        <span class="flex size-16 items-center justify-center rounded-[18px] bg-secondary-50" aria-hidden="true">
          <BaseIcon class="text-2xl text-secondary-600 ph-check-circle-bold" />
        </span>
        <h2 class="mt-4 text-2xl font-bold leading-[30px]">
          {{ t('videoInterview.nextPrompt.title', { n: answerNumber }) }}
        </h2>
        <p class="mt-2 text-base leading-6 text-surface-600">
          {{ t('videoInterview.nextPrompt.body', { current: questionNumber, total: questionCount }) }}
          <template v-if="hasVideo">{{ t('videoInterview.nextPrompt.videoHint') }}</template>
        </p>
        <span
          class="mt-4 inline-flex h-[30px] items-center gap-1.5 rounded-full bg-surface-100 px-2.5 text-[13px] font-bold text-secondary-700"
        >
          <BaseIcon class="text-[10px] ph-clock-bold" />
          {{ t('videoInterview.question.answerTime', { time: formatClock(answerTime) }) }}
        </span>

        <button
          type="button"
          class="mt-6 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary-500 text-[17px] font-bold text-[color:var(--primary-contrast-color,#111827)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600 enabled:active:bg-primary-600 disabled:opacity-60"
          :disabled="preparing"
          :aria-busy="preparing"
          @click="emit('continue')"
        >
          <BaseIcon v-if="preparing" class="animate-spin text-base prime-spinner" aria-hidden="true" />
          {{
            preparing
              ? t('videoInterview.nextPrompt.preparing')
              : t('videoInterview.nextPrompt.continue', { n: questionNumber })
          }}
        </button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean
  /** 1-based number of the answer that was just saved. */
  answerNumber: number
  /** 1-based number of the question that comes next. */
  questionNumber: number
  questionCount: number
  /** Recruiter-configured answer time of the next question, in seconds. */
  answerTime: number
  /** The next question has a video (it starts playing on Continue). */
  hasVideo: boolean
  /** The next question's tracking call (new upload link) is still in flight; Continue waits for it. */
  preparing: boolean
}>()

const emit = defineEmits<{ continue: [] }>()
const { t } = useI18n()
</script>
