<template>
  <p class="text-sm md:text-base lg:text-lg print:text-base">
    {{ timeRange }}
  </p>
</template>

<script setup lang="ts">
defineProps<{
  timeRange: string
}>()
</script>
