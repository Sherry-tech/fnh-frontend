<template>
  <div>
    <BaseCard
      class="mx-6 h-fit lg:h-[600px]"
      :class="{ '!mx-0 !rounded-none !bg-transparent !shadow-none': trimmingDone && !isLgScreen }"
      pt:body="p-0 h-full"
      pt:content="p-0 h-full"
    >
      <template #content>
        <div v-auto-animate class="h-full max-h-fit">
          <VideoInterviewTrimmingDone v-if="trimmingDone" />

          <div v-else class="grid h-full max-h-fit grid-cols-12">
            <div class="relative col-span-12 overflow-hidden lg:col-span-7">
              <VideoTrimmer ref="trimmer" :video="currentVideo" />
            </div>

            <div class="relative col-span-12 p-10 lg:col-span-5">
              <div class="flex h-full flex-col items-center justify-between">
                <!-- Question Progress indicators -->
                <div class="flex w-full justify-center gap-2">
                  <div
                    v-for="(item, index) in videosRecorded?.length"
                    :key="index"
                    :class="` ${currentVideoIndex >= index ? '!w-20 !bg-primary-500' : ''}`"
                    class="h-2 w-2 rounded-full bg-secondary-500 transition-[width] duration-300"
                  />
                </div>
                <div class="text-center">
                  <p class="mb-6 text-2xl">{{ $t('videoInterview.desktop.trimming.answerToQuestion', { n: currentVideoIndex + 1 }) }}</p>
                  <p class="text-4xl font-semibold">
                    {{ $t('videoInterview.desktop.trimming.title') }}
                  </p>
                </div>

                <div>
                  <div class="flex gap-6">
                    <BaseButton severity="secondary" :disabled="!currentVideoIndex" @click="prev">
                      {{ $t('global.general.back') }}
                    </BaseButton>

                    <BaseButton @click="nextVideo">
                      {{ currentVideoIndex === videosRecorded.length - 1 ? $t('videoInterview.review.finish') : $t('videoInterview.desktop.questions.continue') }}
                    </BaseButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </BaseCard>
    <VideoInterviewOption ref="optin" />
  </div>
</template>

<script setup lang="ts">
import VideoTrimmer from '~/components/VideoTrimmer.vue'
import type { RecordedVideo } from '~/ts/types/jobcode.types'

const trimmer = ref<InstanceType<typeof VideoTrimmer>>()
const { saveInterviewTrackData } = useJobcodeStore()
const { videosRecorded, jobcodeData } = storeToRefs(useJobcodeStore())
const currentVideoIndex = ref(0)
const currentVideo = ref<RecordedVideo>()
const trimmingDone = ref(false)
// Phones show the "Congratulations" screen without the white card (it draws its own surfaces).
const isLgScreen = useMediaQuery('(min-width: 1024px)')

const transformRecordedVideos = () => {
  const createUrl = (file: File) => URL.createObjectURL(file)
  videosRecorded.value = videosRecorded.value.map(item => ({
    ...item,
    videoFile: item.file instanceof File ? createUrl(item.file) : '',
    videoLength: 0,
    isTrimmed: false,
    isLastAnswer: false,
    bookingId: jobcodeData.value?.Booking[0].bookingId
  }))
}

const prev = () => {
  currentVideoIndex.value--
  currentVideo.value = videosRecorded.value[currentVideoIndex.value]
}

const nextVideo = () => {
  if (!trimmer.value) return
  const sliderValues = trimmer.value.sliderValues
  const [startTime, endTime] = sliderValues
  const diff = endTime - startTime
  const videoDuration = trimmer.value.videoDuration
  const isLastAnswer = currentVideoIndex.value === videosRecorded.value.length - 1

  videosRecorded.value[currentVideoIndex.value].isTrimmed = diff < videoDuration
  videosRecorded.value[currentVideoIndex.value].trimStartTime = startTime
  videosRecorded.value[currentVideoIndex.value].trimEndTime = endTime
  videosRecorded.value[currentVideoIndex.value].isLastAnswer = isLastAnswer

  if (isLastAnswer) {
    trimmingDone.value = true
  } else currentVideoIndex.value++
  currentVideo.value = videosRecorded.value[currentVideoIndex.value]
}

onMounted(() => {
  transformRecordedVideos()
  currentVideo.value = videosRecorded.value[currentVideoIndex.value]
  saveInterviewTrackData({
    opt: 'redos',
    questions: [],
    interviewState: 'T',
  })
})
</script>
