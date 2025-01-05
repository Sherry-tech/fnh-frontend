<template>
  <div class="mx-auto my-0 max-w-[793px]">
    <div
      v-for="(page, index) in pages"
      :key="index.toString()"
      class="border-1 relative mb-2 border-gray-500"
      :class="`page preview-page page${index + 1}`"
    >
      <img class="block h-auto w-full" :src="page" :alt="`closeup-image-${index + 1}`" />
      <BaseCustomVideoPlayer
        showPlayIcon
        :videoUrl="getRelevantVideoLink(index + 1)"
        :posterImage="candidate?.cProfilePic || profilePic"
        :customStyles="
          index + 1 == 1
            ? '!absolute left-[50%] -translate-x-1/2 top-[30%] !w-[41%] !h-[17%] rounded-2xl overflow-hidden'
            : '!absolute left-[14.25%] top-[32.2%] -translate-x-1/2 !w-[24%] !h-[29%] rounded-2xl overflow-hidden'
        "
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CandidateCloseUp, CandidateDetailsByIdResponse } from '~/ts/types/candidate.types'

definePageMeta({
  layout: 'base-layout',
})
const route = useRoute('closeup-id')
const id = route.params.id
const auth = useAuthStore()
const candidate = ref<CandidateDetailsByIdResponse>()
const isCUExpired = ref<boolean>(false)
const closeupStore = useCloseupStore()
const startTime = ref<number>(0)
const closeup = ref<Partial<CandidateCloseUp[][0]>>()
const pages = ref<string[]>()
const { locale } = useI18n()
const candidateStore = useCandidateStore()
// const { candidateDetails } = storeToRefs(candidateStore)
const { showWarning } = useMetruToast()
const profilePic = ref('')

onMounted(async () => {
  try {
    // await candidateStore.getDetails()
    id === 'example' ? getExampleCandidateDetails() : getCandidateDetails()
  } catch (e) {
    console.error(e)
  }
})

const getCandidateDetails = async () => {
  try {
    const details = await candidateStore.getDetailsById(id)
    if (!details) return
    candidate.value = details
    closeup.value = candidate.value?.Closeup[0]
    pages.value = extractCloseupPages(candidate.value?.CloseupPages[0])
    handleExpiredCloseup()
    handleCUTracking()
  } catch (e) {
    console.log(e)
  }
}

const handleCUTracking = async () => {
  try {
    if (auth.userEmail === candidate.value?.canInfo[0].email) {
      console.log('owner')
    } else if (
      !closeup.value?.closeUpExpired &&
      candidate.value?.closeUpEnrollType &&
      candidate.value?.closeUpEnrollType !== 'Free'
    ) {
      //updating closeup count and starting tracking the watch time
      await closeupStore.updateCandidateCloseupCount({ id: id })
      document.addEventListener('visibilitychange', updateWatchTime)
      startTime.value = Date.now() / 1000
    }
  } catch (e) {
    console.error(e)
  }
}

// const setDefaultPageNumberIfNoPresent = ()=> {
//     // This is a temporary fix as iOS was not setting default pages for video uploads.
//     if (!closeup.value!.metruVideoCoverLetterPage) closeup.value!.metruVideoCoverLetterPage = 1
//     if (!closeup.value!.metruVideoCVPage) closeup.value!.metruVideoCVPage = 2
//     if (!closeup.value!.metruVideoSkillsPage) closeup.value!.metruVideoSkillsPage = 3
// }
const getRelevantVideoLink = (i: number) => {
  // Must be removed onces fixed on iOS side.
  // setDefaultPageNumberIfNoPresent()
  if (closeup.value?.metruVideoCoverLetterPage === i) return closeup.value.metruVideoCoverLetter
  if (closeup.value?.metruVideoCVPage === i) return closeup.value.metruVideoCV
  if (closeup.value?.metruVideoSkillsPage === i) return closeup.value.metruVideoSkills
}

const updateWatchTime = async () => {
  try {
    if (document.visibilityState === 'hidden') {
      const data = {
        candidateEmail: candidate.value?.userEmail,
        accessDateTime: new Date(),
        accessTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        accessDuration: Date.now() / 1000 - startTime.value,
      }
      await closeupStore.updateWatchTime(data)
    } else {
      startTime.value = Date.now() / 1000
      document.removeEventListener('visibilitychange', updateWatchTime)
      document.addEventListener('visibilitychange', updateWatchTime)
    }
  } catch (e) {
    console.error(e)
  }
}

const handleExpiredCloseup = () => {
  try {
    if (closeup.value?.closeUpExpired) {
      isCUExpired.value = true
      pages.value = ['https://d1sge3z4c43rq6.cloudfront.net/metru-closeup/Dummy.jpg']
      showWarning({ message: 'Close-up is expired' })
    }
  } catch (e) {
    console.error(e)
  }
}

const getExampleCandidateDetails = () => {
  const name = locale.value === 'en' ? 'amy' : 'dannika'
  profilePic.value = `/candidate/closeup-example/${name}/videos/landscape.png`
  closeup.value = {
    metruVideoCoverLetterPage: 1,
    metruVideoCVPage: 2,
    metruVideoSkillsPage: 3,
    metruVideoCoverLetter: `/candidate/closeup-example/${name}/videos/coverletter.mp4`,
    metruVideoCV: `/candidate/closeup-example/${name}/videos/cv.mp4`,
    metruVideoSkills: `/candidate/closeup-example/${name}/videos/skills.mp4`,
  }
  pages.value = [
    `/candidate/closeup-example/${name}/page-1.jpg`,
    `/candidate/closeup-example/${name}/page-2.jpg`,
    `/candidate/closeup-example/${name}/page-3.jpg`,
  ]
}
</script>
