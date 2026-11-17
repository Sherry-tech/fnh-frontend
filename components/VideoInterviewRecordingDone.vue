<template>
  <!-- Shown by questions.vue after the last answer while the answers are downloaded for the trimming step. -->
  <VideoInterviewCelebration
    next="trim"
    :title="t('videoInterview.desktop.done.congratulations')"
    :subtitle="t('videoInterview.desktop.done.firstPart')"
  >
    <div v-if="!canGoToTrimming">
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm font-bold leading-5">{{ t('videoInterview.desktop.done.preparingTrimming') }}</p>
        <span class="shrink-0 text-sm font-bold tabular-nums text-secondary-700">{{ percentLabel }}</span>
      </div>
      <div
        class="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-200"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="clampedProgress"
        :aria-label="t('videoInterview.desktop.done.preparingTrimming')"
      >
        <div
          class="vi-progress-fill h-full rounded-full bg-secondary-500 transition-[width] duration-500 ease-out"
          :style="{ width: `${clampedProgress}%` }"
        />
      </div>
    </div>
    <div v-else class="flex items-start gap-3">
      <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary-50" aria-hidden="true">
        <BaseIcon class="text-lg text-secondary-600 ph-scissors" />
      </span>
      <p class="pt-2 text-sm font-bold leading-5">{{ t('videoInterview.desktop.done.pressContinueEdit') }}</p>
    </div>

    <BaseButton class="mt-4 h-12 w-full !rounded-xl" :disabled="!canGoToTrimming" @click="goToTrimming">
      <span class="flex items-center justify-center gap-2 font-semibold">
        <BaseIcon v-if="!canGoToTrimming" class="animate-spin text-base prime-spinner" />
        {{ canGoToTrimming ? t('videoInterview.desktop.questions.continue') : t('videoInterview.desktop.done.pleaseWait') }}
        <BaseIcon v-if="canGoToTrimming" class="text-base ph-arrow-right-bold" />
      </span>
    </BaseButton>
  </VideoInterviewCelebration>
</template>

<script setup lang="ts">
const props = defineProps<{
  progress: number
  canGoToTrimming: boolean
}>()

const { t, locale } = useI18n()

const clampedProgress = computed(() => Math.max(0, Math.min(100, Math.round(props.progress || 0))))
const percentLabel = computed(() =>
  new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 0 }).format(
    clampedProgress.value / 100,
  ),
)

const router = useRouter()
const goToTrimming = () => {
  router.replace({ name: 'video-interview-id-trimming' })
}
</script>

<style scoped>
/* A light sheen travelling over the bar while the answers download. */
.vi-progress-fill {
  background-image: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, 0.45) 50%, transparent 70%);
  background-size: 200% 100%;
  animation: vi-sheen 1.6s linear infinite;
}
@keyframes vi-sheen {
  from {
    background-position: 150% 0;
  }
  to {
    background-position: -50% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vi-progress-fill {
    animation: none;
  }
}
</style>
