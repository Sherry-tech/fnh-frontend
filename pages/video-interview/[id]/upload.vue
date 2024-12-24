<template>
  <div class="flex h-screen items-center justify-center">
    <BaseProgressSpinner />
  </div>
</template>

<script setup lang="ts">
const { videosRecorded } = storeToRefs(useJobcodeStore())
const { updateTrimmingInformation } = useJobcodeStore()
const router = useRouter()

onMounted(async () => {
  try {
    const trimmingInfo = videosRecorded.value.map(async video => {
      return await updateTrimmingInformation(video)
    })
    await Promise.all(trimmingInfo)
    router.replace({ name: 'video-interview-id-completed' })
  } catch (e) {
    console.error(e)
  }
})
</script>
