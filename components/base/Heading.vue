<template>
  <div :class="['flex items-center justify-between border-b border-primary-500 pb-2', Props.class]">
    <p class="text-xl font-semibold">{{ Props.text }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
const Props = defineProps<{
  text: string
  class?: string
}>()
</script>
