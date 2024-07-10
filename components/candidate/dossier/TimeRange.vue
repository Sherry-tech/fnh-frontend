<template>
  <div>
    <p class="text-sm md:text-base lg:text-lg print:text-base">
      {{ timeRange }}
    </p>
    <p class="text-xs md:text-sm lg:text-base print:text-lg text-gray-500">
      {{ duration }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  timeRange: string
  duration: string
}>()
</script>
