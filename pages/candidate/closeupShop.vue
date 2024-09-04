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

    <div>
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CloseupCard } from '~/ts/types/candidate.types'
import CUBasic from '~/assets/images/candidate/closeup/close-up-basic-bg.svg?url'
import CUPro from '~/assets/images/candidate/closeup/close-up-pro-bg.svg?url'
import CUPremium from '~/assets/images/candidate/closeup/close-up-premium-bg.svg?url'

const closeupCards = computed((): CloseupCard[] => [
  {
    to: '/candidate/closeup/closeupBasic',
    backgroundUrl: CUBasic,
    description: 'Close-up + CV templates + Do it yourself!',
    heading: 'Close-up Basic',
    price: '34',
    isShopCard: true,
    imgRT: true,
    reversed: false,
  },
  {
    to: '/candidate/closeup/closeupPro',
    backgroundUrl: CUPro,
    description: 'Close-up + Color Grading + Sound Design!',
    heading: 'Close-up Pro',
    price: '79',
    isShopCard: true,
    reversed: true,
  },
  {
    to: '/candidate/closeup/closeupPremium',
    description: 'Close-up + Color Grading + Video Production + Sound Design + AI Analysis!',
    heading: 'Close-up Premium',
    isShopCard: true,
    backgroundUrl: CUPremium,
    price: '124',
    reversed: false,
  },
])
</script>
