<template>
  <div class="h-full w-full">
    <MediaRecorder ref="recorder" class="h-full w-full" portrait>
      <div class="absolute top-0 flex h-4/6 w-full items-center justify-center">
        <img src="/assets/images/face-cutout-camera.png" class="aspect-auto w-56" />
      </div>
      <div class="absolute bottom-0 z-10 w-full">
        <div class="backdrop-blur-xl bg-surface-900/30 text-surface-0 p-4 rounded-t-xl">
          <div class="text-center">
            <h1 class="mb-2 text-2xl font-bold">
              {{ $t('Check the ') }}
              <span class="text-primary-500">{{ $t('essentials!') }}</span>
            </h1>
            <p class="mb-2 text-sm">
              {{ $t('Check if your camera, microphone, and speakers are working.') }}
            </p>
          </div>
          <div class="mb-2 text-center">
            <h3 class="mb-2 text-primary-500">{{ $t('Video') }}</h3>
            <p class="text-sm mb-2">
              {{ $t('Please make sure your webcam is turned on, and you can see yourself in the camera window.') }}
              <b>{{ $t('Smile! You look great!') }} </b>
            </p>
          </div>
          <div class="grid grid-cols-3 items-start text-center">
            <div class="flex flex-col items-center">
              <h3 class="mb-2 text-primary-500">{{ $t('Microphone') }}</h3>
              <VideoInterviewMicTest/>
            </div>
            <div class="flex flex-col items-center">
              <h3 class="mb-2 text-primary-500">{{ $t('Speakers') }}</h3>
              <VideoInterviewAudioTest hide-text/>
            </div>
            <div class="flex flex-col items-center">
              <h3 class="mb-2 text-primary-500">{{ $t('Network Quality') }}</h3>
              <div>
                <VideoInterviewNetworkTest />
              </div>
            </div>
          </div>
          <p class="mb-2 text-sm text-center">
            {{ $t('Please check your settings if you want to switch outputs. We hope you have a great interview!') }}
          </p>
          <div class="mt-4 text-center">
            <BaseButton :disabled="!recorder?.stream" @click="navigateToQuestions">
              {{ $t('Continue') }}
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
