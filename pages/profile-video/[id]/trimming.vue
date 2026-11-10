<template>
  <div v-auto-animate class="relative h-full">
    <ProfileVideoTrimmingDone v-if="trimmingDone" />

    <div v-else class="relative h-full">
      <div class="relative h-full overflow-hidden">
        <VideoTrimmer ref="trimmer" :video="currentVideo" />
      </div>

      <div class="absolute bottom-0 w-full rounded-t-lg bg-surface-900/30 pb-24 backdrop-blur-xl">
        <div class="flex h-full flex-col items-center justify-between">
          <div class="text-center text-white">
            <p class="mb-4 mt-6 text-xl">
              {{ $t('candidate.profileVideo.answerToQuestion', { n: currentVideoIndex + 1 }) }}
            </p>
            <p class="mb-6 text-2xl font-semibold">
              {{ $t('candidate.profileVideo.trimTitle') }}
            </p>
          </div>

          <div>
            <div class="flex gap-6">
              <BaseButton severity="secondary" :disabled="!currentVideoIndex" @click="prev">
                {{ $t('global.general.back') }}
              </BaseButton>

              <BaseButton @click="nextVideo">
                {{
                  currentVideoIndex === videosRecorded.length - 1
                    ? $t('candidate.profileVideo.finish')
                    : $t('candidate.profileVideo.continue')
                }}
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import VideoTrimmer from '~/components/VideoTrimmer.vue'
import type { RecordedVideo } from '~/ts/types/jobcode.types'

const trimmer = ref<InstanceType<typeof VideoTrimmer>>()
const { videosRecorded, jobcodeData } = storeToRefs(useProfileVideoStore())
const currentVideoIndex = ref(0)
const currentVideo = ref<RecordedVideo>()
const trimmingDone = ref(false)

const transformRecordedVideos = () => {
  const createUrl = (file: File) => (isSafari() ? webkitURL.createObjectURL(file) : URL.createObjectURL(file))
  videosRecorded.value = videosRecorded.value.map(item => ({
    ...item,
    videoFile: item.file instanceof File ? createUrl(item.file) : '',
    videoLength: 0,
    isTrimmed: false,
    isLastAnswer: false,
    bookingId: jobcodeData.value?.Booking[0].bookingId,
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
})
</script>
