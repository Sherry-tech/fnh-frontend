<template>
  <div class="py-2 text-center">
    <h1 class="my-4 text-4xl font-bold">
      {{ $t('candidate.profileVideo.shoot') }}
      <span class="text-secondary-500">{{ $t('candidate.profileVideo.profileVideo') }}</span>
    </h1>
    <h3 class="mb-4 text-2xl font-bold text-secondary-500">{{ $t('candidate.profileVideo.profileVideo') }}</h3>
    <p class="mx-6 mb-4">
      {{ $t('candidate.profileVideo.intro') }}
    </p>
    <hr />
    <h3 class="my-4 text-2xl font-bold text-secondary-500">{{ $t('candidate.profileVideo.recordingPosition') }}</h3>
    <p class="mx-6 mb-4">
      {{ $t('candidate.profileVideo.recordingPositionText') }}
    </p>
    <hr />
    <h3 class="my-4 text-2xl font-bold text-secondary-500">{{ $t('candidate.profileVideo.startRecording') }}</h3>
    <p class="mx-6 mb-4">
      {{ $t('candidate.profileVideo.startRecordingText') }}
    </p>
    <hr />
    <h3 class="my-4 text-2xl font-bold text-secondary-500">{{ $t('candidate.profileVideo.editVideo') }}</h3>
    <p class="mx-6 mb-4">
      {{ $t('candidate.profileVideo.editVideoText') }}
    </p>
    <BaseButton class="my-6" @click="continueToOnboarding">
      {{ $t('candidate.profileVideo.continue') }}
    </BaseButton>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()

const continueToOnboarding = () => {
  router.replace({
    name: 'profile-video-id-cameraSetup',
  })
}
</script>
