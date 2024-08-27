<template>
  <h2
    class="mb-5 ml-10 mr-10 rounded-lg bg-secondary-500 p-3 text-center text-2xl text-white print:ml-0 print:mr-0 print:p-2 print:text-xl"
  >
    {{ headingText }}
  </h2>
</template>

<script setup lang="ts">
defineProps<{
  headingText: string
}>()
</script>
