<template>
  <div v-auto-animate>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  name: 'recruiter',
  layout: 'recruiter-layout',
  middleware: 'recruiter-only',
})

const { getInfo } = useRecruiterStore()
const { isPublicRoute } = useIsPublicRoute()


onMounted(async () => {
  if(isPublicRoute) return
  await getInfo()
})


</script>
