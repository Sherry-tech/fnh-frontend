<template>
  <div class="relative min-h-[600px] w-full h-full overflow-hidden">
    <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-4xl font-semibold text-secondary-500">
        {{ $t('candidate.profileVideo.preparingNextTitle') }}
      </h1>
      <p class="mb-8 text-lg font-medium">
        {{ $t('candidate.profileVideo.preparingNextText') }}
      </p>
      <BaseProgressBar class="mb-4 w-full" :value="progress" />
      <p class="continue-text">{{ $t('candidate.profileVideo.uploadingPrevious') }}</p>
    </div>
    <img class="absolute -left-56 bottom-0 z-10" src="/images/done-left.png" alt="Left" />
    <img class="absolute -right-56 z-10 -top-24" src="/images/done-right-abstract.png" alt="Right" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  progress: number
}>()
</script>
