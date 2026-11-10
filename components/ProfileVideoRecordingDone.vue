<template>
  <div class="relative w-full h-full">
    <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-4xl font-semibold text-secondary-500">
        {{ $t('candidate.profileVideo.congratulations') }}
      </h1>
      <p class="mb-8 text-lg font-medium lg:mb-20">
        {{ $t('candidate.profileVideo.finishedRecording') }}
      </p>
      <img src="@/assets/images/candidate/profile-video/done-hurra.png" alt="hurra" class="mb-8" />
      <p v-if="canGoToTrimming" class="mb-10 text-base font-medium">
        {{ $t('candidate.profileVideo.pressContinueEdit') }}
      </p>
      <p v-else class="mb-10 text-base font-medium">
        {{ $t('candidate.profileVideo.preparingTrimming') }}
      </p>

      <BaseButton @click="goToTrimming" :disabled="!canGoToTrimming">
        {{ !canGoToTrimming ? $t('candidate.profileVideo.pleaseWait') : $t('candidate.profileVideo.continue') }}
      </BaseButton>
    </div>
    <img class="absolute left-0 bottom-0 z-10" src="@/assets/images/candidate/profile-video/done-wave-orange.png" alt="Left" />
    <img class="absolute right-0 -top-0 z-10" src="@/assets/images/candidate/profile-video/done-wave-blue.png" alt="Right" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  progress: number
  canGoToTrimming: boolean
}>()

const router = useRouter()
const goToTrimming = () => {
  router.replace({ name: 'profile-video-id-trimming' })
}
</script>
