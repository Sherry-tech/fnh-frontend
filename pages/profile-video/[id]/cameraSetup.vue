<template>
  <div class="h-full w-full">
    <MediaRecorder ref="recorder" class="h-full w-full" portrait>
      <div class="absolute top-0 flex h-4/6 w-full items-center justify-center">
        <img src="/images/face-cutout-camera.png" class="aspect-auto w-56" />
      </div>
      <div class="absolute bottom-0 z-10 w-full">
        <div class="rounded-t-xl bg-surface-900/30 p-4 text-surface-0 backdrop-blur-xl">
          <div class="text-center">
            <h1 class="mb-2 text-2xl font-bold">
              {{ $t('candidate.profileVideo.checkTitle') }}
              <span class="text-primary-500">{{ $t('candidate.profileVideo.checkTitleHighlight') }}</span>
            </h1>
            <p class="mb-2 text-sm">
              {{ $t('candidate.profileVideo.checkIntro') }}
            </p>
          </div>
          <div class="mb-2 text-center">
            <h3 class="mb-2 text-primary-500">{{ $t('candidate.profileVideo.video') }}</h3>
            <p class="mb-2 text-sm">
              {{ $t('candidate.profileVideo.videoText') }}
              <b>{{ $t('candidate.profileVideo.smile') }} </b>
            </p>
          </div>
          <div class="grid grid-cols-3 items-start text-center">
            <div class="flex flex-col items-center">
              <h3 class="mb-2 text-primary-500">{{ $t('candidate.profileVideo.microphone') }}</h3>
              <VideoInterviewMicTest />
            </div>
            <div class="flex flex-col items-center">
              <h3 class="mb-2 text-primary-500">{{ $t('candidate.profileVideo.speakers') }}</h3>
              <VideoInterviewAudioTest hide-text />
            </div>
            <div class="flex flex-col items-center">
              <h3 class="mb-2 text-primary-500">{{ $t('candidate.profileVideo.networkQuality') }}</h3>
              <div>
                <VideoInterviewNetworkTest />
              </div>
            </div>
          </div>
          <p class="mb-2 text-center text-sm">
            {{ $t('candidate.profileVideo.settingsHint') }}
          </p>
          <div class="mt-4 text-center">
            <BaseButton :disabled="!recorder?.stream" @click="navigateToQuestions">
              {{ $t('candidate.profileVideo.continue') }}
            </BaseButton>
          </div>
        </div>
      </div>
    </MediaRecorder>
  </div>
</template>

<script setup lang="ts">
import MediaRecorder from '~/components/MediaRecorder.vue'

const router = useRouter()

const recorder = ref<InstanceType<typeof MediaRecorder>>()

const navigateToQuestions = () => {
  router.replace({ name: 'profile-video-id-questions' })
}

onMounted(() => {
  recorder.value?.startStream()
})
</script>
