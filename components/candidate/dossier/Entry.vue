<template>
  <section :class="['mb-4 flex flex-col pb-2 lg:pb-4 print:ml-0 print:mr-0 print:border-none print:break-inside-avoid', customClass]">
    <slot />
  </section>
</template>

<script setup lang="ts">
defineProps<{
  customClass?: string
}>()
</script>
