<template>
  <VideoInterviewPrepareMobile v-if="!isLgScreen" @start="startInterview" />
  <div v-else class="flex w-full justify-center">
    <BaseCarousel class="w-full md:w-[800px]" :value="instructions" :numVisible="1" :numScroll="1" :page="page">
      <template #item="slotProps">
        <BaseCard
          v-if="slotProps.index === 0"
          class="h-auto min-h-[300px] md:min-h-[450px] bg-no-repeat md:bg-[url('/assets/images/top-left-wr.png')]"
        >
          <template #content>
            <div class="relative flex items-center justify-center">
              <BaseIcon
                class="absolute right-0 top-0 cursor-pointer text-2xl text-secondary-500 ph-caret-double-right"
                @click="page = 6"
              />
              <!-- <img
            v-if="showSkipBtn"
            src="/assets/img/skip-btn.png"
            class="skip-btn"
            @click="onSkipBtn"
          > -->
              <div class="mt-12 text-center">
                <h1 class="mb-6 text-4xl font-semibold">Find & Hire Interview</h1>
                <h1 class="mb-6 text-4xl font-semibold uppercase text-primary-500">SUITE</h1>
                <p class="mb-6 px-10 text-lg font-medium md:px-24">
                  {{ $t('Welcome to the video interview with') }}
                  <span class="font-semibold text-primary-500"> {{ jobcodeData?.company[0].compName }}</span>
                </p>
                <p class="mb-6 px-10 text-lg font-normal md:px-28">
                  {{
                    $t('Before we start, here are the most important things that you should check before you take off.')
                  }}
                </p>
                <p v-if="totalQuestions" class="mb-6 text-base">
                  {{ $t('This interview consists of') }}
                  <b>{{ totalQuestions + ' ' + $t(`question${totalQuestions > 1 ? 's' : ''}.`) }}</b>
                </p>
                <p v-if="expiredDate && !jobcodeData?.company[0].corporateIdentityStyle" class="mb-6 text-base">
                  {{ $t('Expires: ') + expiredDate }}
                </p>
                <p v-if="totalDuration" class="mb-6 text-base">
                  {{ $t('Duration: ') + totalDuration + ' ' + $t(`minute${totalDuration > 1 ? 's' : ''}`) }}
                </p>
              </div>
            </div>
          </template>
        </BaseCard>
        <BaseCard v-else class="h-auto min-h-[300px] md:min-h-[450px]" pt:body="h-full" pt:content="h-full">
          <template #content>
            <div class="flex h-full flex-col items-center justify-center text-center">
              <div class="mb-6 px-2 text-base md:px-36" v-html="slotProps.data.desc" />
              <div class="flex items-center justify-between">
                <img :src="slotProps.data.img" alt="abstract-background-image" />
              </div>
              <BaseButton
                v-if="slotProps.index === 6"
                :label="$t('Start Interview')"
                class="mt-12 w-60"
                @click="startInterview"
              />
            </div>
          </template>
        </BaseCard>
      </template>
    </BaseCarousel>
  </div>
</template>

<script setup lang="ts">
const { jobcodeData } = storeToRefs(useJobcodeStore())
const { $dayjs } = useNuxtApp()
const router = useRouter()
const page = ref(0)

// Phones get one checklist (VideoInterviewPrepareMobile) instead of the 7-slide carousel; desktop keeps it.
const isLgScreen = useMediaQuery('(min-width: 1024px)')

const totalQuestions = computed(() => {
  return jobcodeData.value?.questions.length
})

const expiredDate = computed(() => {
  if (!jobcodeData.value) return
  const { publishDate, runtime } = jobcodeData.value
  return new Date($dayjs(publishDate?.$date).add(runtime, 'days').toISOString()).toLocaleDateString('en-GB')
})

const totalDuration = computed(() => {
  if (!jobcodeData.value) return
  return jobcodeData.value.questions.reduce((acc, item) => (acc += item.questionAnswerTime), 0) / 60
})

const startInterview = () => {
  router.replace({
    name: 'video-interview-id-cameraSetup',
  })
}

const instructions = ref([
  {
    desc: '',
    img: '',
  },
  {
    desc: `Make sure that you are in a tidy and clean environment. Find a simple background for your recording.`,
    img: '/images/abstract1-wr.png',
  },
  {
    desc: `Find a quiet place. Close windows and set your phone to silent so you're not interrupted during recording.`,
    img: '/images/abstract2-wr.png',
  },
  {
    desc: `A stable network connection is required to conduct the interview. So make sure you are connected via LAN.`,
    img: '/images/abstract3-wr.png',
  },
  {
    desc: `A stable camera is key and holding your phone up for a longer duration might be exhausting. Avoid it by using a tripod or a stack of books to elevate your device.`,
    img: '/images/abstract6-wr.png',
  },
  {
    desc: `Film in a well lit place.`,
    img: '/images/abstract4-wr.png',
  },
  {
    desc: `You're all set! <br /> Good luck!`,
    img: '/images/abstract5-wr.png',
  },
])
</script>
