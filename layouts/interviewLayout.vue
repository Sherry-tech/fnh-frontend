<template>
  <div class="min-h-screen w-screen bg-surface-100 relative">
    <img class="absolute top-0 left-32 hidden sm:block" src="/assets/images/top-left-blob.png" alt="bg-image-top-left">
    <img class="absolute bottom-0 right-0 hidden sm:block" src="/assets/images/bottom-right-blob.png" alt="bg-image-bottom-right">
    <slot />
  </div>
</template>

<script setup lang="ts">
</script>
