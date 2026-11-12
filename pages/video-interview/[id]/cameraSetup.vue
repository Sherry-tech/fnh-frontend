<template>
  <div>
    <template v-if="!isLgScreen">
      <!-- v-show keeps the check (and its camera) alive, so "Zurück" from the email step needs no new prompt. -->
      <VideoInterviewCameraSetupMobile v-show="!showEmailStep" @continue="openEmailStep" />
      <VideoInterviewEmailMobile v-if="showEmailStep" @back="showEmailStep = false" />
    </template>
    <BaseCard v-else class="mx-6 h-fit lg:h-[600px]" pt:body="p-0 h-full" pt:content="p-0 h-full">
      <template #content>
        <div class="grid h-full grid-cols-12">
          <div class="relative col-span-12 lg:col-span-7">
            <MediaRecorder ref="recorder" show-mask show-bottom-message />
          </div>
          <div class="col-span-12 p-10 lg:col-span-5">
            <div class="">
              <div class="text-center">
                <h1 class="mb-4 text-4xl font-bold">
                  {{ $t('videoInterview.desktop.setup.checkTitle') }}
                  <span class="text-primary-500">{{ $t('videoInterview.desktop.setup.checkTitleHighlight') }}</span>
                </h1>
                <p class="mb-4">
                  {{ $t('videoInterview.desktop.setup.checkIntro') }}
                </p>
                <p class="lg:hidden">
                  {{ $t('videoInterview.desktop.setup.settingsHint') }}
                </p>
              </div>
              <div class="mb-4">
                <h3 class="mb-2 text-primary-500">{{ $t('videoInterview.desktop.setup.camera') }}</h3>
                <p>
                  {{ $t('videoInterview.desktop.setup.cameraText') }}
                  <b>{{ $t('videoInterview.desktop.setup.smile') }} </b>
                </p>
              </div>
              <div class="mb-4">
                <h3 class="mb-2 text-primary-500">{{ $t('videoInterview.desktop.setup.microphone') }}</h3>
                <VideoInterviewMicTest />
              </div>
              <div class="mb-4">
                <h3 class="mb-2 text-primary-500">{{ $t('videoInterview.desktop.setup.speakers') }}</h3>
                <VideoInterviewAudioTest ref="audioTest" />
              </div>
              <div class="mb-4">
                <h3 class="mb-2 text-primary-500">{{ $t('videoInterview.desktop.setup.networkQuality') }}</h3>
                <div>
                  <VideoInterviewNetworkTest />
                </div>
              </div>
              <p class="mb-3 text-center">
                {{ $t('videoInterview.desktop.setup.settingsHint') }}
              </p>
              <div class="mt-10 text-center">
                <BaseButton :disabled="!recorder?.stream" @click="toggleOptin()">
                  {{ $t('videoInterview.desktop.setup.continue') }}
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </template>
    </BaseCard>
    <VideoInterviewOptin ref="optin" />
  </div>
</template>

<script setup lang="ts">
import VideoInterviewOptin from '~/components/VideoInterviewOptin.vue'
import MediaRecorder from '~/components/MediaRecorder.vue'

const optin = ref<InstanceType<typeof VideoInterviewOptin>>()
const recorder = ref<InstanceType<typeof MediaRecorder>>()
const audioTest = ref<{ stop: () => void }>()

// The opt-in dialog opens over this page, so stop the speaker test tone here rather than letting it play on.
const toggleOptin = () => {
  audioTest.value?.stop()
  optin.value?.toggleOptin()
}

// Phones and tablets get the step-by-step setup (permission explained before the browser asks, then a
// compact check, then the email as its own screen); desktop keeps the side-by-side card and the
// VideoInterviewOptin modal.
const isLgScreen = useMediaQuery('(min-width: 1024px)')

const showEmailStep = ref(false)
const openEmailStep = () => {
  showEmailStep.value = true
  window.scrollTo({ top: 0, behavior: 'instant' })
}

// Desktop branch only: on mobile `recorder` isn't rendered and the mobile setup asks for the camera itself.
onMounted(() => {
  recorder.value?.startStream()
})

// A tablet rotated past lg mounts the desktop branch late, so start its preview then.
watch(isLgScreen, async isLg => {
  if (!isLg) return
  await nextTick()
  recorder.value?.startStream()
})
</script>
