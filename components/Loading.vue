<template>
  <BaseSkeleton v-bind="$attrs" :class="['mb-4 !h-52', classList]" />
</template>

<script setup lang="ts">
const props = defineProps<{
  classList?: string
}>()
</script>
