<template>
  <div class="flex min-h-screen items-center justify-center">
    <BaseCard class="m-6 w-full md:w-[600px]">
      <template #content>
        <div v-if="jobcodeData">
          <div>
            <div>
              <div class="flex items-center gap-4">
                <img
                  :src="jobcodeData.company[0].companyLogo || defaultCompanyLogo"
                  alt="company-logo"
                  class="aspect-square w-28 rounded-xl bg-primary-500"
                />
                <div class="text">
                  <h1 v-if="jobcodeData?.company" class="text-2xl font-semibold">
                    {{ jobcodeData.company[0].compName }}
                  </h1>
                  <p v-if="jobcodeData">{{ jobcodeData.jobcode_title }}</p>
                </div>
              </div>
              <div>
                <BaseVideoPlayer
                  v-if="videoLink"
                  :videoUrl="videoLink"
                  class="my-4 overflow-hidden rounded-xl"
                  showPlayIcon
                />
              </div>
              <div class="my-4">
                <h3 class="mb-2 text-center text-2xl font-semibold">
                  {{ jobcodeData.onBoardingTitle }}
                </h3>
                <p v-if="jobcodeData.onBoardingDescription" class="desc text-grey text-center">
                  {{ jobcodeData.onBoardingDescription }}
                </p>
              </div>
            </div>
            <div class="text-center" v-if="!isMobile()">
              <p class="mb-4">
                {{
                  $t(
                    'Start the interview directly via your browser. Make sure your device has a camera and a microphone.',
                  )
                }}
              </p>
              <BaseButton :label="$t('global.buttons.continue')" @click="startInterview" />
            </div>
          </div>
        </div>
        <div v-if="isMobile()" v-auto-animate class="mt-4 text-center">
          <p class="text-xl font-bold text-primary-500">{{ $t('How do you want to start the video interview?') }}</p>
          <div class="mt-4 flex justify-center gap-4">
            <BaseButton @click="$router.push(`/video-interview/${jobcodeId}/${uniqueId}`)">
              {{ $t('Continue on Browser') }}
            </BaseButton>
            <BaseButton severity="secondary" @click="toggleAppText">
              {{ $t('Find & Hire App') }}
            </BaseButton>
          </div>

          <div v-if="showAppText">
            <p class="my-4">
              {{
                $t(
                  'If you want to do the interview via app you have to download it from the Appstore first and then launch from this page with the "Go to interview" button',
                )
              }}
            </p>
            <div>
              <BaseButton @click="storeLink">
                {{ $t('Download App') }}
              </BaseButton>
            </div>
          </div>
        </div>
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import defaultCompanyLogo from '~/assets/images/company/default-company-logo.png'

definePageMeta({
  layout: 'interview-layout',
})
const { getJobcodeById } = useJobcodeStore()
const { jobcodeData } = storeToRefs(useJobcodeStore())
const route = useRoute('job-interview-id')
const router = useRouter()

const jobcodeId = route.params.id
const uniqueId = (route.query.uniqueId as string) || ''

const playStoreLink = 'https://play.google.com/store/apps/details?id=com.metru.metru'
const appStoreLink = 'https://itunes.apple.com/ml/app/jobcode/id1271477183?mt=8&ign-mpt=uo%3D4'

getJobcodeById({ id: jobcodeId, uniqueId })

const videoLink = computed(() => {
  if (!jobcodeData.value) return
  let link = ''
  const { onBoardingVideoLink, Booking } = jobcodeData.value
  if (Booking && Booking.length) {
    link = Booking[0].jobReelLink || onBoardingVideoLink || ''
  } else {
    link = onBoardingVideoLink || ''
  }
  return link
})

const [showAppText, toggleAppText] = useToggle()

const startInterview = () => {
  router.push({
    name: 'video-interview-id',
    params: {
      id: jobcodeId,
    },
    query: {
      uniqueId,
    },
  })
}

const storeLink = () => {
  if (isAndroid()) {
    window.location.href = playStoreLink
  } else if (isIos()) {
    window.location.href = appStoreLink
  }
}
</script>
