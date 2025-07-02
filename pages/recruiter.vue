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

const { isPublicRoute } = useIsPublicRoute()

onMounted(() => {
  if (isPublicRoute) return
})
</script>
