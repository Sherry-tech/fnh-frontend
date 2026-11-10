<template>
  <BaseCard class="mx-6 h-fit lg:h-[600px]" pt:body="p-0 h-full" pt:content="p-0 h-full">
    <template #content>
      <div v-auto-animate class="h-full max-h-fit">
        <div v-if="!showVideo" class="relative min-h-[600px] w-full">
          <div class="absolute z-20 flex h-full w-full flex-col items-center justify-center px-10 text-center">
            <h1 class="mb-6 text-5xl font-bold text-primary-500 lg:text-6xl">
              {{ $t('videoInterview.desktop.done.congratulations') }}
            </h1>
            <p
              class="mb-4 text-lg font-medium lg:mb-10 lg:text-2xl"
              v-html="$t('videoInterview.desktop.completed.sentTo', { company: escapeHtml(company?.compName) })"
            />

            <div class="mb-20 flex items-center justify-around gap-4">
              <img
                :src="recruiterInfo?.profilePic || '/images/send-app-pic.svg'"
                alt="Recruiter Picture"
                class="aspect-square w-36 rounded-full border-4 border-secondary-500"
              >

              <div class="text-left">
                <p class="mb-2 text-2xl font-semibold">{{ $t('videoInterview.desktop.completed.contactPerson') }}</p>
                <p class="text-lg font-medium">{{ recruiterInfo?.recContact }}</p>
                <a :href="`mailto:${recruiterInfo?.recruiterEmail}`" class="text-base">{{
                  recruiterInfo?.recruiterEmail
                }}</a>
              </div>
            </div>

            <p class="text-base font-medium">
              {{ $t('videoInterview.desktop.completed.questionsHint') }}
            </p>
            <p class="mb-10 text-base font-medium">
              {{ $t('videoInterview.desktop.completed.goodLuck') }}
            </p>

            <BaseButton @click="router.push('/')">
              {{ $t('videoInterview.review.finish') }}
            </BaseButton>
          </div>
          <img
            class="absolute hidden md:block bottom-0 z-10 -left-52 rotate-[25deg] h-full xl:left-0"
            src="/images/send-left-wr.png"
            alt="Left"
          >
          <img
            class="absolute hidden xl:block -left-64 bottom-0 z-10 h-full xl:left-0"
            src="/images/send-wr-left-abstract.png"
            alt="Left"
          >
          <img
            class="absolute hidden md:block -right-64 top-0 z-10 h-full xl:right-0"
            src="/images/send-right-abstract.png"
            alt="Right"
          >
          <BaseIcon v-if="welcomeVideo" class="ph-play-fill z-20 text-white text-4xl absolute top-10 left-10 cursor-pointer" @click="showWelcomeVideo"/>
        </div>
        <BaseCustomVideoPlayer v-else ref="videoPlayer" :videoUrl="welcomeVideo"/>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import BaseCustomVideoPlayer from '~/components/base/CustomVideoPlayer.vue'

const router = useRouter()

const videoPlayer = ref<InstanceType<typeof BaseCustomVideoPlayer>>()
const { jobcodeData } = storeToRefs(useJobcodeStore())
const recruiterInfo = jobcodeData.value?.RecruiterInfo[0]?.recInfo[0]
const company = jobcodeData.value?.company[0]
const welcomeVideo = jobcodeData.value?.Booking[0].jobReelLink || jobcodeData.value?.onBoardingVideoLink
const [showVideo, toggleShowVideo] = useToggle()

// const stopVideo = () => {
//   toggleShowVideo(false)
// }
const showWelcomeVideo = () => {
  toggleShowVideo(true)
}
</script>
