<template>
  <div class="py-2 text-center">
    <h1 class="my-4 text-4xl font-bold">
      {{ $t('Shoot ') }}<span class="text-secondary-500">{{ $t('Profile video') }}</span>
    </h1>
    <h3 class="mb-4 text-2xl font-bold text-secondary-500">{{ $t('Profile video') }}</h3>
    <p class="mx-6 mb-4">
      {{
        $t(
          'With your Profile video, you can be completely natural and realistic. With four ready-made questions we guide you through the recording, which of course you can repeat as often as you like. Watch the Profile video directly on your profile or you can send a link, which allows you to view your video without a Find & Hire account.',
        )
      }}
    </p>
    <hr />
    <h3 class="my-4 text-2xl font-bold text-secondary-500">{{ $t('Recording position') }}</h3>
    <p class="mx-6 mb-4">
      {{ $t('Find a suitable shooting position, if you need help, have a look at our tutorial.') }}
    </p>
    <hr />
    <h3 class="my-4 text-2xl font-bold text-secondary-500">{{ $t('Start recording') }}</h3>
    <p class="mx-6 mb-4">
      {{
        $t(
          'You have 30 seconds to read the question. After the time has elapsed, there will be a 5 second countdown before recording starts. Of course, if you do not like your shot, you can repeat it as often as you like.',
        )
      }}
    </p>
    <hr />
    <h3 class="my-4 text-2xl font-bold text-secondary-500">{{ $t('Edit video') }}</h3>
    <p class="mx-6 mb-4">
      {{ $t('Then you can see the beginning and the end of the video and cut it until you like it.') }}
    </p>
    <BaseButton class="my-6" @click="continueToOnboarding">
      {{ $t('Continue') }}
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
