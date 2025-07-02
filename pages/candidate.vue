<template>
  <div v-auto-animate>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  name: 'candidate',
  layout: 'candidate-layout',
  middleware: 'candidate-only',
})

const candidateStore = useCandidateStore()
const { isPublicRoute } = useIsPublicRoute()
const { applyDefaultColor } = useCIStyle()

onMounted(async () => {
  if (isPublicRoute) return
  await candidateStore.getInfo()
  await candidateStore.getDetails()
  applyDefaultColor()
})
</script>
