<template>
  <div class="col-span-12">
    <BaseCard class="mb-6" pt:body:class="text-center">
      <template #content>
        <div class="text-3xl font-semibold">Products</div>
      </template>
    </BaseCard>

    <div class="mb-6 grid grid-cols-1 grid-rows-3 gap-8 md:grid-cols-3 md:grid-rows-1 md:gap-14">
      <template v-for="(closeupCard, index) in closeupCards" :key="index">
        <div class="relative md:max-w-[350px]">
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
import CUBasic from '~/assets/images/candidate/closeup/closeupBasicBG.svg?url'
import CUPro from '~/assets/images/candidate/closeup/closeupProBG.svg?url'
import CUPremium from '~/assets/images/candidate/closeup/closeupPremiumBG.svg?url'

const closeupCards = computed((): CloseupCard[] => [
  {
    to: '/candidate/closeupShop/closeupBasic',
    backgroundUrl: CUBasic,
    description: 'Close-up + CV templates + Do it yourself!',
    heading: 'Close-up Basic',
    price: '34',
    isShopCard: true,
    imgRT: true,
    reversed: false,
  },
  {
    to: '/candidate/closeupShop/closeupPro',
    backgroundUrl: CUPro,
    description: 'Close-up + Color Grading + Sound Design!',
    heading: 'Close-up Pro',
    price: '79',
    isShopCard: true,
    reversed: true,
  },
  {
    to: '/candidate/closeupShop/closeupPremium',
    description: 'Close-up + Color Grading + Video Production + Sound Design + AI Analysis!',
    heading: 'Close-up Premium',
    isShopCard: true,
    backgroundUrl: CUPremium,
    price: '124',
    reversed: false,
  },
])
</script>
