<template>
  <BaseCard pt:content:class="text-center">
    <template #content>
      <div class="mb-3 mt-5 text-3xl">{{ $t('CU.paymentSuccess') }}</div>
      <div class="mt-5 text-3xl text-primary-500">{{ $t('CU.thankYou') }}</div>
      <div class="mb-3 text-3xl">{{ $t('CU.purchaseThankYou') }}</div>
      <div class="flex items-center justify-center">
        <purchaseBlob class="w-[240px]" />
      </div>
      <div class="mb-3 mt-5 text-3xl">{{ $t('CU.startCloseUp') }}</div>
      <NuxtLink to="/candidate/closeup/yourCloseup" class="text-xl text-secondary-500 underline">{{
        $t('CU.backToDashboard')
      }}</NuxtLink>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import purchaseBlob from '~/assets/images/candidate/closeup/cuSuccess.svg?skipsvgo'
</script>
