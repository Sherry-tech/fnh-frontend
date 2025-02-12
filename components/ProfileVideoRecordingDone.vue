<template>
  <div class="relative w-full h-full">
    <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-4xl font-semibold text-secondary-500">
        {{ $t('Congratulations!') }}
      </h1>
      <p class="mb-8 text-lg font-medium lg:mb-20">
        {{ $t(`You have finished the recording of your Profile video!`) }}
      </p>
      <img src="@/assets/images/candidate/profile-video/done-hurra.png" alt="hurra" class="mb-8" />
      <p v-if="canGoToTrimming" class="mb-10 text-base font-medium">
        {{ $t(`Press 'Continue' to start editing your videos`) }}
      </p>
      <p v-else class="mb-10 text-base font-medium">
        {{ $t(`Preparing the trimming screen, Please wait...`) }}
      </p>

      <BaseButton @click="goToTrimming" :disabled="!canGoToTrimming">
        {{ !canGoToTrimming ? $t('Please Wait...') : $t('Continue') }}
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
