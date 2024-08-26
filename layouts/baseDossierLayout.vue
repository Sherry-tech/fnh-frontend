<template>
  <div class="bg-surface-100 min-h-screen">
    <slot />
  </div>
</template>

<script setup lang="ts">
useHead({
  meta: [{
    name: 'viewport', content: 'width=device-width, initial-scale=0, maximum-scale=1'
  }]
})
</script>
