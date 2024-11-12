<template>
  <BaseCard pt:content:class="text-center">
    <template #content>
      <div class="mb-3 mt-5 text-3xl">Payment Successful</div>
      <div class="mt-5 text-3xl text-primary-500">Thankyou</div>
      <div class="mb-3 text-3xl">For your purchase!</div>
      <div class="flex items-center justify-center">
        <purchaseBlob class="w-[240px]" />
      </div>
      <div class="mb-3 mt-5 text-3xl">Start your Close-up now!</div>
      <NuxtLink to="/candidate/closeup/yourCloseup/closeupBasic" class="text-xl text-secondary-500 underline"
        >Back to dashboard</NuxtLink
      >
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import purchaseBlob from '~/assets/images/candidate/closeup/cuSuccess.svg?skipsvgo'
</script>
