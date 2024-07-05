<template>
  <div v-auto-animate>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'candidate-layout',
  middleware: 'candidate-only',
})
</script>
