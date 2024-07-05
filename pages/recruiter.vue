<template>
  <div v-auto-animate>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'recruiter-layout',
  middleware: 'recruiter-only',
})
</script>
