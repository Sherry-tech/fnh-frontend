<template>
  <div v-auto-animate class="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12">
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

onMounted(() => {
  candidateStore.getInfo()
})
</script>
