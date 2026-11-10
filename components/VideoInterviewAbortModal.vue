<template>
  <BaseDialog v-model:visible="showAbort" class="m-4 w-screen sm:w-[500px]">
    <template #container>
      <div class="p-6">
        <div
          v-if="!isLimitedAndStep3"
          class="mx-auto mb-6 aspect-square w-fit rounded-full border-4 border-primary-500 p-3 text-primary-500 opacity-80"
        >
          <BaseIcon class="block text-5xl ph-exclamation-mark" />
        </div>
        <div class="m-6 text-center text-surface-600">
          <h1 class="mb-6 text-4xl font-semibold">{{ $t('videoInterview.desktop.abort.title') }}</h1>
          <p v-show="abortCount > 1" class="mb-2 text-primary-500">
            {{ $t('videoInterview.desktop.abort.nextCancelStops') }}
          </p>
          <p v-show="isLimitedAndStep3" class="mb-4 text-3xl font-medium">
            {{ $t('videoInterview.desktop.abort.timeToChoose') }}
          </p>
          <p v-show="isLimitedAndStep3" class="mb-6 text-2xl">
            {{ $t('videoInterview.desktop.abort.seconds', abortTimer) }}
          </p>
          <p class="text-xl">
            {{
              isLimitedAndStep3
                ? $t('videoInterview.desktop.abort.consumesRedo')
                : $t('videoInterview.desktop.abort.confirm')
            }}
          </p>
        </div>

        <div v-if="isLimitedAndStep3" class="flex items-center justify-center gap-6">
          <BaseButton :label="$t('videoInterview.desktop.abort.cancelButton')" @click="cancelInterview" />
          <BaseButton severity="secondary" :label="$t('videoInterview.desktop.abort.continueButton')" @click="close" />
        </div>

        <div v-else class="flex items-center justify-center gap-6">
          <BaseButton class="w-36" :label="$t('global.buttons.no')" @click="close" />
          <BaseButton class="w-36" severity="secondary" :label="$t('global.buttons.yes')" @click="cancelInterview" />
        </div>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
const route = useRoute()
const [showAbort, toggleAbort] = useToggle()

const { initiateInterview } = useJobcodeStore()
const { isEndlessRestartAndRedos } = storeToRefs(useJobcodeStore())

const isLimitedAndStep3 = computed(() => {
  return route.name === 'video-interview-id-questions' && isEndlessRestartAndRedos
})

const abortCount = ref(0)
const abortTimer = ref(30)
let interval: NodeJS.Timeout

const show = () => {
  toggleAbort(true)
  if (!isLimitedAndStep3.value) return
  abortCount.value++
  if (abortCount.value === 2) abortTimer.value = 15
  else if (abortCount.value === 3) {
    toggleAbort(false)
    setTimeout(() => cancelInterview(), 500)
    return
  }
  interval = setInterval(() => {
    abortTimer.value--
    if (abortTimer.value === 0) close()
  }, 1000)
}

const stopInterval = () => {
  clearInterval(interval)
}

const close = () => {
  stopInterval()
  toggleAbort(false)
}

const cancelInterview = async() => {
  close()
  abortCount.value = 0
  abortTimer.value = 30
  await initiateInterview()
}

defineExpose({
  show,
  close,
})
</script>
