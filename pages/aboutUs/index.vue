<template>
  <div class="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-8">
    <img src="@/assets/images/logos/find-hire-logo.png" class="max-w-[200px]" />
    <h4 class="text-center text-2xl text-primary-500">
      {{ $t('aboutUs.headingText') }}
    </h4>
    <p class="w-full max-w-[600px] text-center">
      {{ $t('aboutUs.description') }}
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
})
</script>
