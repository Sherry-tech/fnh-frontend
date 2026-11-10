<template>
  <div class="relative min-h-[600px] w-full">
    <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-4xl font-semibold text-secondary-500 lg:text-7xl">
        {{ $t('videoInterview.desktop.done.congratulations') }}
      </h1>
      <p class="mb-8 text-lg font-medium lg:mb-20 lg:text-2xl">
        {{ $t('videoInterview.desktop.done.firstPart') }}
      </p>
      <p v-if="canGoToTrimming" class="mb-10 text-base font-medium">
        {{ $t('videoInterview.desktop.done.pressContinueEdit') }}
      </p>
      <p v-else class="mb-10 text-base font-medium">
        {{ $t('videoInterview.desktop.done.preparingTrimming') }}
      </p>

      <BaseProgressBar class="mb-4 w-full sm:w-1/2" :value="progress" />

      <BaseButton @click="goToTrimming" :disabled="!canGoToTrimming">
        {{
          !canGoToTrimming
            ? $t('videoInterview.desktop.done.pleaseWait')
            : $t('videoInterview.desktop.questions.continue')
        }}
      </BaseButton>
    </div>
    <img class="absolute -left-56 bottom-0 z-10 lg:left-0" src="/images/done-left.png" alt="Left" />
    <img class="absolute -right-56 right-0 top-0 z-10 lg:right-0" src="/images/done-right-abstract.png" alt="Right" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  progress: number
  canGoToTrimming: boolean
}>()

const router = useRouter()
const goToTrimming = () => {
  router.replace({ name: 'video-interview-id-trimming' })
}
</script>
