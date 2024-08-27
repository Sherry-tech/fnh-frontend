<template>
  <div :class="['mb-10 flex items-center justify-between border-b border-primary-500 pb-2', Props.class]">
    <p class="text-2xl font-medium">{{ Props.text }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
const Props = defineProps<{
  text: string
  class?: string
}>()
</script>
