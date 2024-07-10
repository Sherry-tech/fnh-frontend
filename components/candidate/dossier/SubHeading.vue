<template>
  <h2
    class="mb-4 rounded-lg bg-secondary-500 pb-2 pt-2 text-center text-white md:text-lg lg:mb-8 lg:p-3 lg:text-2xl print:ml-0 print:mr-0 print:mb-6 print:p-2 print:text-xl print:break-after-avoid"
  >
    {{ headingText }}
  </h2>
</template>

<script setup lang="ts">
defineProps<{
  headingText: string
}>()
</script>
