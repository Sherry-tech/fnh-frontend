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

      <BaseButton @click="router.replace({ name: 'candidate-dashboard' })">
        {{ $t('Finish') }}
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
const { updateProfileVideoTrimming } = useProfileVideoStore()

onMounted(async () => {
  try {
    const trimmingInfo = videosRecorded.value.map(async video => {
      return await updateProfileVideoTrimming(video)
    })
    await Promise.all(trimmingInfo)
  } catch (e) {
    console.error(e)
  }
})
</script>
