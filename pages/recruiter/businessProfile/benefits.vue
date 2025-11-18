<template>
  <BaseCard class="mb-6">
    <template #content>
      <h2 class="mb-10 border-b border-primary-500 pb-2 text-2xl text-secondary-500">{{ $t('Top Benefits') }}</h2>
      <div class="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        <RecruiterBusinessProfileBenefitsModal
          v-for="benefit in 5"
          :key="benefit"
          class="col-span-1"
          benefitType="top"
          :serialNumber="benefit"
        />
      </div>
      <h2 class="mb-10 border-b border-primary-500 pb-2 text-2xl text-secondary-500">{{ $t('Standard Benefits') }}</h2>
      <div class="grid grid-cols-4 gap-4">
        <RecruiterBusinessProfileBenefitsModal
          v-for="benefit in 15"
          :key="benefit"
          class="col-span-1"
          benefitType="standard"
          :serialNumber="benefit"
        />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import RecruiterBusinessProfileBenefitsModal from '~/components/RecruiterBusinessProfileBenefitsModal.vue'
</script>
