<template>
  <!-- Mobile camera setup (cameraSetup.vue renders it below the lg breakpoint; desktop keeps its layout):
       04 explain before the browser asks → 04b denied / unavailable with a way out → 05 compact tech check.
       Fills the viewport under the interview header (80 px on mobile + the wrapper's 24 px bottom padding)
       so the primary button sits at the bottom without scrolling. -->
  <div class="flex min-h-[calc(100dvh-6.5rem)] flex-col px-5 pb-5 text-surface-900">
    <div v-if="step === 'pending'" class="flex flex-1 items-center justify-center">
      <BaseIcon class="animate-spin text-xl text-secondary-600 prime-spinner" />
    </div>

    <section v-else-if="step === 'intro'" class="flex flex-col items-center pt-4 text-center">
      <div class="flex gap-3" aria-hidden="true">
        <span class="flex size-16 items-center justify-center rounded-[18px] bg-secondary-50">
          <BaseIcon class="text-lg text-secondary-600 ph-video-camera" />
        </span>
        <span class="flex size-16 items-center justify-center rounded-[18px] bg-secondary-50">
          <BaseIcon class="text-lg text-secondary-600 ph-microphone" />
        </span>
      </div>
      <h1 class="mt-5 text-[26px] font-bold leading-8">{{ t('videoInterview.cameraSetup.permissionTitle') }}</h1>
      <p class="mt-2 text-base leading-6 text-surface-600">{{ t('videoInterview.cameraSetup.permissionBody') }}</p>
      <p class="mt-5 flex items-center gap-2 text-sm leading-5 text-surface-600">
        <BaseIcon class="shrink-0 text-xs ph-lock-simple" />
        {{ t('videoInterview.cameraSetup.permissionPrivacy') }}
      </p>
    </section>

    <section v-else-if="step === 'denied' || step === 'unavailable'" class="flex flex-col pt-4">
      <span class="flex size-14 items-center justify-center rounded-2xl bg-red-50" aria-hidden="true">
        <BaseIcon class="text-lg text-red-700 ph-warning-circle" />
      </span>
      <h1 class="mt-4 text-2xl font-bold leading-[30px]">
        {{
          step === 'denied'
            ? t('videoInterview.cameraSetup.deniedTitle')
            : t('videoInterview.cameraSetup.unavailableTitle')
        }}
      </h1>
      <p class="mt-2 text-base leading-6 text-surface-600">
        {{
          step === 'denied'
            ? t('videoInterview.cameraSetup.deniedBody')
            : t('videoInterview.cameraSetup.unavailableBody')
        }}
      </p>
      <ol v-if="step === 'denied'" class="mt-4 flex flex-col gap-3.5 rounded-2xl bg-white p-4">
        <li v-for="(text, index) in deniedSteps" :key="index" class="flex items-start gap-3">
          <span
            class="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-secondary-50 text-[13px] font-bold text-secondary-700"
          >
            {{ index + 1 }}
          </span>
          <span class="text-[15px] leading-[21px]">{{ text }}</span>
        </li>
      </ol>
    </section>

    <!-- v-show, not v-if: the recorder has to exist before the camera is requested. -->
    <section v-show="step === 'check'" class="flex flex-col">
      <h1 class="mb-2 text-lg font-bold leading-6">{{ t('videoInterview.cameraSetup.checkTitle') }}</h1>
      <div
        ref="previewBox"
        class="relative h-[min(240px,31dvh)] overflow-hidden rounded-2xl bg-surface-900 [&_video]:!min-h-0"
      >
        <MediaRecorder ref="recorder" silent-errors>
          <div class="pointer-events-none absolute inset-0 z-20">
            <div
              class="absolute left-1/2 top-[46%] aspect-[3/4] h-[62%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-dashed border-white/75"
              aria-hidden="true"
            />
            <p class="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white">
              {{ t('videoInterview.cameraSetup.previewChip') }}
            </p>
            <p
              class="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-3 py-1 text-[13px] font-bold text-white"
            >
              {{ t('videoInterview.cameraSetup.faceHint') }}
            </p>
          </div>
        </MediaRecorder>
      </div>

      <ul class="mt-3 divide-y divide-surface-100 overflow-hidden rounded-2xl bg-white">
        <li class="flex min-h-[54px] items-center gap-3 px-4 py-1.5">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary-50"
            aria-hidden="true"
          >
            <BaseIcon class="text-sm text-secondary-600 ph-video-camera" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-bold leading-5">{{ t('videoInterview.cameraSetup.camera') }}</p>
            <p class="text-[13px] leading-[18px] text-surface-600">{{ t('videoInterview.cameraSetup.cameraReady') }}</p>
          </div>
          <p class="flex items-center gap-1.5 text-sm font-bold text-secondary-600">
            <BaseIcon class="text-xs ph-check-bold" />
            {{ t('videoInterview.cameraSetup.ready') }}
          </p>
        </li>

        <li class="flex min-h-[54px] items-center gap-3 px-4 py-1.5">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary-50"
            aria-hidden="true"
          >
            <BaseIcon class="text-sm text-secondary-600 ph-microphone" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-bold leading-5">{{ t('videoInterview.cameraSetup.microphone') }}</p>
            <p
              class="text-[13px] leading-[18px]"
              :class="micHeard ? 'font-bold text-secondary-600' : 'text-surface-600'"
            >
              {{ micHeard ? t('videoInterview.cameraSetup.micHeard') : t('videoInterview.cameraSetup.micSpeak') }}
            </p>
          </div>
          <button v-if="audioSuspended" type="button" :class="SMALL_BUTTON" @click="resumeAudio">
            {{ t('videoInterview.cameraSetup.micTest') }}
          </button>
          <div v-else class="flex h-[22px] items-end gap-[3px]" aria-hidden="true">
            <span
              v-for="bar in MIC_BARS"
              :key="bar.height"
              class="w-1 rounded-sm"
              :class="micLevel >= bar.threshold ? 'bg-secondary-500' : 'bg-surface-200'"
              :style="{ height: `${bar.height}px` }"
            />
          </div>
        </li>

        <li class="flex min-h-[54px] items-center gap-3 px-4 py-1.5">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary-50"
            aria-hidden="true"
          >
            <BaseIcon class="text-sm text-secondary-600 ph-speaker-high" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-bold leading-5">{{ t('videoInterview.cameraSetup.speaker') }}</p>
            <p class="text-[13px] leading-[18px] text-surface-600">{{ t('videoInterview.cameraSetup.speakerHint') }}</p>
          </div>
          <button type="button" :class="SMALL_BUTTON" @click="toggleTone">
            <BaseIcon class="text-[10px]" :class="tonePlaying ? 'ph-stop-fill' : 'ph-play-fill'" />
            {{ tonePlaying ? t('videoInterview.cameraSetup.stop') : t('videoInterview.cameraSetup.play') }}
          </button>
          <audio
            ref="testTone"
            src="/mp3/check.mp3"
            preload="none"
            @play="tonePlaying = true"
            @pause="tonePlaying = false"
            @ended="tonePlaying = false"
          />
        </li>

        <li class="flex min-h-[54px] items-center gap-3 px-4 py-1.5">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary-50"
            aria-hidden="true"
          >
            <BaseIcon class="text-sm text-secondary-600 ph-wifi-high" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-bold leading-5">{{ t('videoInterview.cameraSetup.connection') }}</p>
            <p class="text-[13px] leading-[18px] text-surface-600">
              {{ t(`videoInterview.cameraSetup.connectionHint.${quality}`) }}
            </p>
          </div>
          <p class="flex items-center gap-1.5 text-sm font-bold" :class="connectionColor">
            <BaseIcon v-if="quality === 'checking'" class="animate-spin text-xs prime-spinner" />
            <BaseIcon v-else-if="quality === 'good'" class="text-xs ph-check-bold" />
            <BaseIcon v-else class="text-xs ph-warning-circle" />
            {{ t(`videoInterview.cameraSetup.connectionLabel.${quality}`) }}
          </p>
        </li>
      </ul>
    </section>

    <div v-if="step !== 'pending'" class="mt-auto flex flex-col gap-1 pt-4">
      <button
        v-if="step === 'intro'"
        type="button"
        :class="PRIMARY_BUTTON"
        :disabled="requesting"
        @click="requestCamera"
      >
        <BaseIcon v-if="requesting" class="animate-spin text-sm prime-spinner" />
        {{ t('videoInterview.cameraSetup.allow') }}
      </button>
      <template v-else-if="step === 'denied' || step === 'unavailable'">
        <button type="button" :class="PRIMARY_BUTTON" :disabled="requesting" @click="requestCamera">
          <BaseIcon v-if="requesting" class="animate-spin text-sm prime-spinner" />
          {{ t('videoInterview.cameraSetup.retry') }}
        </button>
        <button type="button" class="h-11 text-[15px] font-bold text-secondary-600" @click="reloadPage">
          {{ t('videoInterview.cameraSetup.reload') }}
        </button>
      </template>
      <button v-else type="button" :class="PRIMARY_BUTTON" :disabled="!hasStream" @click="onContinue">
        {{ t('videoInterview.cameraSetup.continue') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import MediaRecorder from '~/components/MediaRecorder.vue'

const emit = defineEmits<{ continue: [] }>()
const { t } = useI18n()

// Orange fill with a label colour picked for contrast (useCIStyle sets --primary-contrast-color);
// white on the default orange is only 1.7:1.
const PRIMARY_BUTTON =
  'flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary-500 text-[17px] font-bold text-[color:var(--primary-contrast-color,#111827)] transition-colors active:bg-primary-600 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600'
const SMALL_BUTTON =
  'flex h-11 shrink-0 items-center gap-1.5 rounded-[10px] border-[1.5px] border-secondary-600 bg-white px-3.5 text-sm font-bold text-secondary-600'

type Step = 'pending' | 'intro' | 'denied' | 'unavailable' | 'check'
const step = ref<Step>('pending')
const requesting = ref(false)
const recorder = ref<InstanceType<typeof MediaRecorder>>()
const previewBox = ref<HTMLElement>()
const hasStream = computed(() => Boolean(recorder.value?.stream))

// getUserMedia error names that mean "the candidate (or a site setting) said no".
const PERMISSION_ERRORS = ['NotAllowedError', 'SecurityError', 'PermissionDeniedError']

const host = window.location.hostname
const deniedSteps = computed(() => [
  t('videoInterview.cameraSetup.deniedStep1', { host }),
  t('videoInterview.cameraSetup.deniedStep2'),
  t('videoInterview.cameraSetup.deniedStep3'),
])

const readPermission = async (): Promise<'granted' | 'denied' | 'prompt'> => {
  try {
    const [camera, microphone] = await Promise.all([
      navigator.permissions.query({ name: 'camera' as PermissionName }),
      navigator.permissions.query({ name: 'microphone' as PermissionName }),
    ])
    if (camera.state === 'denied' || microphone.state === 'denied') return 'denied'
    if (camera.state === 'granted' && microphone.state === 'granted') return 'granted'
  } catch {
    // No camera/microphone support in the Permissions API (e.g. Firefox): explain and ask as usual.
  }
  return 'prompt'
}

// --- Microphone level, read from the preview stream (no second getUserMedia capture).
const MIC_BARS = [
  { height: 6, threshold: 0.04 },
  { height: 9, threshold: 0.12 },
  { height: 12, threshold: 0.22 },
  { height: 15, threshold: 0.34 },
  { height: 18, threshold: 0.48 },
  { height: 22, threshold: 0.64 },
]
const micLevel = ref(0)
const micHeard = ref(false)
const audioSuspended = ref(false)
let audioContext: AudioContext | undefined
let meterSource: MediaStreamAudioSourceNode | undefined
let meterFrame = 0

// iOS only starts an AudioContext inside a user gesture, so this runs synchronously in the tap handler.
const primeAudio = () => {
  try {
    audioContext ??= new AudioContext()
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {})
  } catch {
    audioContext = undefined // No Web Audio: the meter stays empty, everything else works.
  }
}

const resumeAudio = () => {
  audioContext?.resume().catch(() => {})
}

const stopMicMeter = () => {
  cancelAnimationFrame(meterFrame)
  meterSource?.disconnect()
  meterSource = undefined
}

const startMicMeter = () => {
  stopMicMeter()
  const stream = recorder.value?.stream
  if (!audioContext || !stream?.getAudioTracks().length) return
  const analyser = audioContext.createAnalyser()
  analyser.fftSize = 512
  meterSource = audioContext.createMediaStreamSource(stream)
  meterSource.connect(analyser)
  const samples = new Uint8Array(analyser.fftSize)
  let lastPaint = 0
  const tick = (now: number) => {
    meterFrame = requestAnimationFrame(tick)
    audioSuspended.value = audioContext?.state !== 'running'
    if (now - lastPaint < 66) return // ~15 updates a second is enough for a level meter
    lastPaint = now
    analyser.getByteTimeDomainData(samples)
    let sum = 0
    for (const sample of samples) {
      const value = (sample - 128) / 128
      sum += value * value
    }
    micLevel.value = Math.min(1, Math.sqrt(sum / samples.length) * 5)
    if (micLevel.value > 0.2) micHeard.value = true
  }
  meterFrame = requestAnimationFrame(tick)
}

// --- Camera
const requestCamera = async () => {
  if (requesting.value) return
  primeAudio() // before the first await, while the tap still counts as a user gesture
  requesting.value = true
  const ok = await recorder.value?.startStream()
  requesting.value = false
  if (ok) {
    step.value = 'check'
    await nextTick()
    // The preview was hidden while the stream arrived; make sure it plays now that it is visible.
    previewBox.value
      ?.querySelector('video')
      ?.play()
      .catch(() => {})
    startMicMeter()
  } else {
    step.value = PERMISSION_ERRORS.includes(recorder.value?.streamError ?? '') ? 'denied' : 'unavailable'
  }
}

// A reload starts again from the interview intro (initiateInterview redirects to onboarding).
const reloadPage = () => window.location.reload()

// --- Speaker test
const testTone = ref<HTMLAudioElement>()
const tonePlaying = ref(false)
const stopTone = () => {
  const audio = testTone.value
  if (!audio) return
  audio.pause()
  audio.currentTime = 0
}
const toggleTone = async () => {
  const audio = testTone.value
  if (!audio) return
  if (!audio.paused) {
    stopTone()
    return
  }
  try {
    await audio.play()
  } catch {
    tonePlaying.value = false
  }
}

// cameraSetup.vue only hides this step (v-show keeps the camera alive for "Back"), so nothing unmounts and the
// 33 s tone would play on over the next screen. Stop it on the tap that leaves.
const onContinue = () => {
  stopTone()
  emit('continue')
}

// --- Connection
const { quality, check: checkConnection } = useConnectionQuality()
const connectionColor = computed(() => {
  if (quality.value === 'good') return 'text-secondary-600'
  if (quality.value === 'checking') return 'text-surface-600'
  return 'text-amber-800'
})

onMounted(async () => {
  checkConnection()
  const permission = await readPermission()
  if (permission === 'granted') {
    // Already allowed earlier: no prompt will appear, so skip the explanation.
    await requestCamera()
  } else {
    step.value = permission === 'denied' ? 'denied' : 'intro'
  }
})

onBeforeUnmount(() => {
  stopMicMeter()
  audioContext?.close().catch(() => {})
  testTone.value?.pause()
})
</script>
