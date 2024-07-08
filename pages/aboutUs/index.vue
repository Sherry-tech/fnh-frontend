<template>
  <div class="flex justify-center items-center gap-8 flex-col py-8 px-4 min-h-screen">
    <img src="@/assets/images/logos/metru-logo.svg" class="max-w-[200px]" >
    <h4 class="text-2xl text-primary-500">
      {{ $t('aboutUs.headingText') }}
    </h4>
    <p class="w-[600px] text-center">
      {{ $t('aboutUs.description') }}
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default'
})
</script>