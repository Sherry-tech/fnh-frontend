<template>
  <div v-auto-animate>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  name: 'admin',
  layout: 'admin-layout',
  middleware: 'admin-only',
})
</script>
