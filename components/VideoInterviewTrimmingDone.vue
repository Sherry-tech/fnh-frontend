<template>
  <!-- Shown by trimming.vue after the last answer is trimmed; Continue goes to the upload (or sign-up) step. -->
  <VideoInterviewCelebration
    next="send"
    :title="t('videoInterview.desktop.done.congratulations')"
    :subtitle="t('videoInterview.desktop.done.sendToRecruiter')"
  >
    <div class="flex items-start gap-3">
      <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary-50" aria-hidden="true">
        <BaseIcon class="text-lg text-secondary-600 ph-paper-plane-tilt" />
      </span>
      <p class="pt-2 text-sm font-bold leading-5">{{ t('videoInterview.desktop.done.pressContinueUpload') }}</p>
    </div>

    <BaseButton class="mt-4 h-12 w-full !rounded-xl" @click="sendApplication">
      <span class="flex items-center justify-center gap-2 font-semibold">
        {{ t('videoInterview.desktop.questions.continue') }}
        <BaseIcon class="text-base ph-arrow-right-bold" />
      </span>
    </BaseButton>
  </VideoInterviewCelebration>
</template>

<script setup lang="ts">
const { t } = useI18n()
const router = useRouter()
const { isCandidate, isLoggedIn } = useAuthStore()

const sendApplication = () => {
  if (isLoggedIn && isCandidate) {
    router.replace({ name: 'video-interview-id-upload' })
  } else router.replace({ name: 'video-interview-id-signupVI' })
}
</script>
