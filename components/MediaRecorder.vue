<template>
  <div class="relative h-full w-full">
    <video
      ref="video"
      muted
      autoplay
      class="h-full min-h-96 w-full -scale-x-100 bg-primary-500 object-cover sm:rounded-xl"
    />
    <div class="absolute top-0 z-10 flex h-full w-full items-center justify-center">
      <img v-if="showMask" src="/images/face-cutout-camera.png" class="aspect-auto w-48 lg:w-56" />
    </div>
    <p v-if="showBottomMessage" class="absolute bottom-4 w-full text-center text-base text-white sm:text-2xl">
      {{ $t('Position yourself within the camera mask') }}
    </p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import MediaRecorderAPI from '~/utils/MediaRecorderAPI'

const {
  showMask = false,
  showBottomMessage = false,
  portrait,
  silentErrors = false,
} = defineProps<{
  showMask?: boolean
  showBottomMessage?: boolean
  portrait?: boolean
  /** Skip the generic "not detected" toast; the parent reads `streamError` and explains the problem itself. */
  silentErrors?: boolean
}>()

const { showWarning } = useMetruToast()

const video = ref<HTMLVideoElement>()
const recorder = ref<InstanceType<typeof MediaRecorderAPI>>()
const isRecording = ref(false)

const { stream, start, stop } = useUserMedia({
  constraints: reactive({
    video: {
      width: { ideal: portrait ? 720 : 1280 },
      height: { ideal: portrait ? 1280 : 720 },
      facingMode: 'user',
      aspectRatio: {
        min: portrait ? 9 / 16 : 16 / 9,
      },
    },
    audio: { echoCancellation: true },
  }),
})

watchEffect(() => {
  if (video.value && stream.value) {
    video.value.srcObject = stream.value
    recorder.value = new MediaRecorderAPI(stream.value)
  }
})

const stopStream = async () => {
  return stop()
}

// Name of the last getUserMedia failure (e.g. NotAllowedError when the candidate denied access,
// NotFoundError / NotReadableError when no camera is usable); undefined while the stream works.
const streamError = ref<string>()

const startStream = async () => {
  try {
    await start()
  } catch (e) {
    streamError.value = (e as { name?: string } | undefined)?.name || 'Error'
    if (!silentErrors) {
      showWarning({
        title: `Camera or microphone not detected!`,
        message: 'Please start the interview from a device that has a camera and a microphone.',
      })
    }
    return false
  }
  // useUserMedia resolves without a stream when the camera API is unavailable (e.g. insecure context).
  streamError.value = stream.value ? undefined : 'NotSupportedError'
  return Boolean(stream.value)
}

// Test for the iOS 18+ frozen-video bug: without a timeslice WebKit writes the whole take as a
// single fragment and the video track stops ~20s in while audio keeps recording. Flushing every
// second tests whether fragmenting avoids that. Other platforms don't freeze — left unchanged.
const RECORDING_TIMESLICE = detectPlatform() === 'iOS' ? 1000 : undefined

const startRecording = async () => {
  await startStream()
  isRecording.value = true
  return await recorder.value?.startRecording(RECORDING_TIMESLICE)
}

const stopRecording = async () => {
  isRecording.value = false
  await recorder.value?.stopRecording()
  await stopStream()
}

const pauseRecording = async () => {
  isRecording.value = false
  return await recorder.value?.pauseRecording()
}

const resumeRecording = async () => {
  isRecording.value = true
  return await recorder.value?.resumeRecording()
}

const getBlob = async () => {
  return await recorder.value?.getBlob()
}

const getMimeType = () => {
  return recorder.value?.getMimeType() || 'video/mp4'
}

onBeforeUnmount(async () => {
  await stopStream()
})

defineExpose({
  startStream,
  stopStream,
  stream,
  streamError,
  isRecording,
  startRecording,
  stopRecording,
  pauseRecording,
  resumeRecording,
  getBlob,
  getMimeType,
})
</script>
