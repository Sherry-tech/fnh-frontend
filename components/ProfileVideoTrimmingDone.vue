<template>
  <div class="relative h-full w-full overflow-hidden">
    <div class="relative z-30 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-5xl font-semibold text-secondary-500">
        {{ $t('candidate.profileVideo.congratulations') }}
      </h1>
      <p class="mb-8 text-base font-medium lg:mb-20">
        {{ $t('candidate.profileVideo.postproduction') }}
      </p>
      <p class="mb-10 text-sm font-medium">
        {{ $t('candidate.profileVideo.madeIt') }}
      </p>

      <BaseButton :loading="isFinishing" :disabled="isFinishing" @click="startFinish">
        {{ $t('candidate.profileVideo.finish') }}
      </BaseButton>
    </div>
    <img
      class="absolute bottom-0 left-0 z-20 w-72"
      src="@/assets/images/candidate/profile-video/abstract4-left.png"
      alt="Left"
    />
    <img
      class="absolute bottom-0 left-0 z-10"
      src="@/assets/images/candidate/profile-video/done-wave-orange.png"
      alt="Left"
    />
    <img
      class="absolute -top-0 right-0 z-10"
      src="@/assets/images/candidate/profile-video/done-wave-blue.png"
      alt="Right"
    />
  </div>
</template>

<script setup lang="ts">
const router = useRouter()

const { videosRecorded } = storeToRefs(useProfileVideoStore())
const { updateProfileVideoTrimming, markProfileVideoProcessing } = useProfileVideoStore()
// On "Finish": post-production (merging the trimmed answers into the profile
// video) runs server-side and takes a couple of minutes. We don't hold the user
// here for it — we only wait for the merge to be *requested*, then send them to
// their profile, where the video shows a "processing" state until it's ready.
const isFinishing = ref(false)
let cancelled = false

// Submit the trim instructions as soon as this screen appears (gives the
// server a head start on merging while the user reads the text), and keep the
// promise so "Finish" can wait for post-production to actually be requested.
const trimmingSubmission = ref<Promise<unknown>>()

const startFinish = async () => {
  if (isFinishing.value) return
  isFinishing.value = true

  // The toast for a failed submission is surfaced by the store.
  await trimmingSubmission.value

  // The user may have aborted the flow while the request was in flight — don't
  // yank them elsewhere or flag a video that isn't being produced.
  if (cancelled) return

  // Hand the wait over to the profile, which shows a "processing" state on the
  // video for the expected post-production duration.
  markProfileVideoProcessing()
  router.replace({ name: 'candidate-dashboard' })
}

onBeforeUnmount(() => {
  cancelled = true
})

onMounted(() => {
  trimmingSubmission.value = Promise.all(
    videosRecorded.value.map(video => updateProfileVideoTrimming(video)),
  ).catch(e => console.error(e))
})
</script>
