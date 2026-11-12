<template>
  <!-- Mobile invitation (screen 01): pages/job-interview/[id].vue renders it below lg; desktop keeps its card.
       One clear start in the browser; the app stays available as a secondary option on phones. -->
  <div class="flex min-h-dvh flex-col px-5 pt-4 text-surface-900">
    <div class="flex items-center gap-3">
      <img
        :src="companyLogo"
        alt=""
        class="size-12 shrink-0 rounded-xl border border-surface-200 bg-white object-cover"
      />
      <div class="min-w-0">
        <p class="truncate text-[17px] font-bold leading-[22px]">{{ companyName }}</p>
        <p v-if="jobTitle" class="truncate text-[15px] leading-5 text-surface-600">{{ jobTitle }}</p>
      </div>
    </div>

    <!-- The frame takes the video's own shape (16:9 until its metadata arrives), so `object-contain` has nothing
         to letterbox. A fixed height on a phone-wide frame left dark bars down both sides that grew with the
         screen width. Height-capped for short screens, where the frame narrows (centred) instead. The
         `loadedmetadata` listener needs `.capture`: media events do not bubble out of BaseVideoPlayer. -->
    <div
      v-if="videoUrl"
      class="relative mt-4 w-full shrink-0 self-center overflow-hidden rounded-2xl bg-surface-900 supports-[not(aspect-ratio:1)]:h-[186px]"
      :style="videoFrameStyle"
      @loadedmetadata.capture="onVideoMetadata"
    >
      <div class="absolute inset-0">
        <BaseVideoPlayer :video-url="videoUrl" show-play-icon display-as-is />
      </div>
    </div>

    <h1 v-if="title" class="mt-4 text-[21px] font-bold leading-[27px]">{{ title }}</h1>
    <p v-if="description" class="mt-1.5 text-[15px] leading-[21px] text-surface-600">{{ description }}</p>

    <ul class="mt-4 grid gap-2" :class="expiresOn ? 'grid-cols-3' : 'grid-cols-2'">
      <li class="rounded-xl bg-white p-2.5">
        <p class="text-base font-bold leading-[21px]">{{ questionCount }}</p>
        <p class="text-xs leading-4 text-surface-600">
          {{ t('videoInterview.invitation.questionsLabel', questionCount) }}
        </p>
      </li>
      <li class="rounded-xl bg-white p-2.5">
        <p class="text-base font-bold leading-[21px]">
          {{ t('videoInterview.invitation.minutes', { minutes: answerMinutes }) }}
        </p>
        <p class="text-xs leading-4 text-surface-600">{{ t('videoInterview.invitation.answerTimeLabel') }}</p>
      </li>
      <li v-if="expiresOn" class="rounded-xl bg-white p-2.5">
        <p class="text-base font-bold leading-[21px]">{{ expiresOn }}</p>
        <p class="text-xs leading-4 text-surface-600">{{ t('videoInterview.invitation.expiresLabel') }}</p>
      </li>
    </ul>

    <!-- Sticky: when long recruiter texts push the page past the viewport, the start stays reachable. -->
    <div class="sticky bottom-0 mt-auto bg-surface-100 pb-5 pt-4">
      <button type="button" :class="PRIMARY_BUTTON" @click="emit('start')">
        {{ t('videoInterview.invitation.start') }}
      </button>
      <p class="mt-1.5 text-center text-[13px] leading-[18px] text-surface-600">
        {{ t('videoInterview.invitation.browserNote') }}
      </p>
      <template v-if="showAppOption">
        <button
          type="button"
          class="mt-1 h-11 w-full text-[15px] font-bold text-secondary-600"
          :aria-expanded="appInfoOpen"
          @click="toggleAppInfo"
        >
          {{ t('videoInterview.invitation.useApp') }}
        </button>
        <div v-if="appInfoOpen" class="flex flex-col items-center gap-3 rounded-xl bg-white p-3 text-center">
          <p class="text-sm leading-5 text-surface-600">{{ t('videoInterview.invitation.appInfo') }}</p>
          <button
            type="button"
            class="h-11 rounded-[10px] border-[1.5px] border-secondary-600 bg-white px-4 text-sm font-bold text-secondary-600"
            @click="emit('downloadApp')"
          >
            {{ t('videoInterview.invitation.downloadApp') }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  companyName: string
  companyLogo: string
  jobTitle?: string
  videoUrl?: string
  /** Recruiter-authored onBoardingTitle / onBoardingDescription. */
  title?: string
  description?: string
  questionCount: number
  /** Total answer time, already formatted for the locale (e.g. "10,5"). */
  answerMinutes: string
  /** Formatted expiry date; undefined hides the tile (CI tenants, as on the old welcome slide). */
  expiresOn?: string
  /** Only phones get the app option (the app is in the App Store / Play Store). */
  showAppOption: boolean
}>()

const emit = defineEmits<{
  start: []
  downloadApp: []
}>()

const { t } = useI18n()
const appInfoOpen = ref(false)

// Opening the app info can push the page past the viewport. Jump to the end so the sticky button block
// settles in place instead of covering the facts above it. Not scrollIntoView (it treats the sticky block
// as already visible) and not smooth: Chromium drops a smooth scroll that starts before the taller page
// has been painted. The jump is only as long as the info box.
const toggleAppInfo = async () => {
  appInfoOpen.value = !appInfoOpen.value
  if (!appInfoOpen.value) return
  await nextTick()
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
}

// Same cap as the question card (questions.vue). svh, not dvh: a dvh cap changes as Safari's bars collapse,
// so a capped frame would resize while the candidate scrolls.
const VIDEO_MAX_HEIGHT = 'min(250px, 34svh)'
const videoRatio = ref(16 / 9)
const onVideoMetadata = (event: Event) => {
  if (event.target instanceof HTMLVideoElement) videoRatio.value = videoAspectRatio(event.target) ?? videoRatio.value
}
const videoFrameStyle = computed(() => ({
  aspectRatio: String(videoRatio.value),
  // Engines without svh drop this declaration and keep the full-width class.
  width: `min(100%, calc(${VIDEO_MAX_HEIGHT} * ${videoRatio.value}))`,
}))

// Orange fill with a label colour picked for contrast (useCIStyle sets --primary-contrast-color).
const PRIMARY_BUTTON =
  'flex h-[52px] w-full items-center justify-center rounded-xl bg-primary-500 text-[17px] font-bold text-[color:var(--primary-contrast-color,#111827)] transition-colors active:bg-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600'
</script>
