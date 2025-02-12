<template>
  <div class="col-span-12">
    <BaseCard class="mb-6" pt:body:class="text-center">
      <template #content>
        <div class="py-2 text-center text-4xl font-medium">Products</div>
      </template>
    </BaseCard>

    <div class="mb-6 grid grid-cols-1 grid-rows-3 gap-6 md:grid-cols-3 md:grid-rows-1 md:gap-6">
      <template v-for="(closeupCard, index) in closeupCards" :key="index">
        <div class="relative">
          <CandidateCloseupCard v-bind="closeupCard" />
        </div>
      </template>
    </div>

    <div v-auto-animate>
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CloseupCard } from '~/ts/types/candidate.types'

const closeupCards = computed((): CloseupCard[] => [
  {
    to: '/candidate/closeupShop/closeupBasic',
    backgroundUrl: '/candidate/closeup/closeupBasicBG.svg',
    description: 'Close-up + CV templates + Teleprompter + Do it yourself!',
    heading: 'Close-up Basic',
    price: '34',
    isShopCard: true,
    imgRT: true,
    reversed: false,
  },
  {
    to: '/candidate/closeupShop/closeupPro',
    backgroundUrl: '/candidate/closeup/closeupProBG.svg',
    description: 'Close-up + AI Analysis + Teleprompter',
    heading: 'Close-up Pro',
    price: '99',
    isShopCard: true,
    reversed: true,
  },
  {
    to: '/candidate/closeupShop/closeupPremium',
    description: 'Close-up + Color grading + Teleprompter+ Sound Design + AI Analysis!',
    heading: 'Close-up Premium',
    isShopCard: true,
    backgroundUrl: '/candidate/closeup/closeupPremiumBG.svg',
    price: '124',
    reversed: false,
  },
])
</script>
