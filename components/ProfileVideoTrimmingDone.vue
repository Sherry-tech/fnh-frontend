<template>
  <div class="relative h-full w-full overflow-hidden">
    <div class="relative z-30 flex h-full w-full flex-col items-center justify-center px-10 text-center">
      <h1 class="mb-6 text-5xl font-semibold text-secondary-500">
        {{ $t('Congratulations!') }}
      </h1>
      <p class="mb-8 text-base font-medium lg:mb-20">
        {{ $t(`Postproduction starts. Your Profile video will appear soon in your Candidate profile.`) }}
      </p>
      <p class="mb-10 text-sm font-medium">
        {{ $t(`You made it`) }}
      </p>

      <BaseButton v-if="!isFinishing" @click="startFinish">
        {{ $t('Finish') }}
      </BaseButton>

      <div v-else class="w-full max-w-sm">
        <div class="h-3 w-full overflow-hidden rounded-full bg-secondary-100">
          <div
            class="h-full rounded-full bg-secondary-500 transition-[width] duration-300 ease-out"
            :style="{ width: `${progress}%` }"
          />
        </div>
        <p class="mt-3 text-sm font-medium text-secondary-500">{{ progress }}%</p>
      </div>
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
const { updateProfileVideoTrimming } = useProfileVideoStore()
// On "Finish": post-production (merging the trimmed answers into the profile
// video) runs server-side. For the profile-video flow we intentionally hold
// this loader for a fixed duration — it always runs the full 2 min 30 sec
// before redirecting, giving merging time to complete rather than cutting out
// early. The bar climbs linearly across that fixed window.
const FINISH_DURATION = 150_000 // fixed 2 min 30 sec loader, then redirect
const isFinishing = ref(false)
const progress = ref(0)
let cancelled = false

// Submit the trim instructions as soon as this screen appears (gives the
// server a head start on merging while the user reads the text), and keep the
// promise so "Finish" can wait for post-production to actually be requested.
const trimmingSubmission = ref<Promise<unknown>>()

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const startFinish = async () => {
  if (isFinishing.value) return
  isFinishing.value = true

  const start = performance.now()
  // Fill the bar linearly across the fixed duration; reserve 100% for the end.
  const { pause: stopBar } = useIntervalFn(() => {
    const elapsed = performance.now() - start
    progress.value = Math.min(99, Math.round((elapsed / FINISH_DURATION) * 100))
  }, 200)

  // Make sure post-production was actually requested before we wait it out
  // (the toast for a failed submission is surfaced by the store).
  await trimmingSubmission.value

  // Hold the loader for the full fixed duration regardless of merge status.
  while (!cancelled && performance.now() - start < FINISH_DURATION) {
    await wait(500)
  }

  stopBar()
  if (cancelled) return
  progress.value = 100
  await wait(400) // let the bar visibly reach 100% before navigating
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
