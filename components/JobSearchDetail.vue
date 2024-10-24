<template>
  <div class="flex gap-7 align-middle">
    <div class="min-w-12 text-center">
      <i :class="`pi ${icon} text-xl text-secondary-500`" />
    </div>
    <p class="md:line-clamp-1 md:text-ellipsis">{{ detail }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  detail: string
  icon: string
}>()
</script>
