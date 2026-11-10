<template>
  <div class="relative min-h-[600px] w-full">
    <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-5xl font-semibold text-secondary-500 lg:text-6xl">
        {{ $t('videoInterview.desktop.done.congratulations') }}
      </h1>
      <p class="mb-8 text-base font-medium lg:mb-20 lg:text-xl">
        {{ $t('videoInterview.desktop.done.sendToRecruiter') }}
      </p>
      <p class="mb-10 text-sm font-medium">
        {{ $t('videoInterview.desktop.done.pressContinueUpload') }}
      </p>

      <BaseButton @click="sendApplication">
        {{ $t('videoInterview.desktop.questions.continue') }}
      </BaseButton>
    </div>
    <img class="absolute -left-72 top-0 z-10 lg:-left-60 lg:h-full" src="/images/trimming-left-abstract.png" alt="Left" />
    <img class="absolute hidden lg:block bottom-0 z-10 lg:left-0" src="/images/abstract4-left.png" alt="Left" />
    <img class="absolute -right-72 right-0 top-0 z-10 lg:right-0 h-full" src="/images/trimming-right-abstract.png" alt="Right" />
  </div>
</template>

<script setup lang="ts">

const router = useRouter()
// const { jobcodeData } = storeToRefs(useJobcodeStore())
const { isCandidate, isLoggedIn } = useAuthStore()

const sendApplication = () => {
  // if(!jobcodeData.value?.uploadIL) {
  //   router.replace({name: 'video-interview-id-signupVI'})
  //   return
  // }
  // router.replace({name: 'video-interview-id-upload'})
  if(isLoggedIn && isCandidate) {
    router.replace({name: 'video-interview-id-upload'})
  } else router.replace({name: 'video-interview-id-signupVI'})
}
</script>
