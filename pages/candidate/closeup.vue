<template>
  <div class="col-span-12">
    <BaseCard class="mb-6" pt:body:class="text-center">
      <template #content>
        <div class="text-3xl font-semibold">Close-Up</div>
      </template>
    </BaseCard>

    <div class="mb-6 grid grid-cols-1 grid-rows-3 gap-8 md:grid-cols-3 md:grid-rows-1 md:gap-14">
      <template v-for="closeupCard in closeupCards">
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

const closeupCards = computed((): CloseupCard[] => [
  {
    to: '/candidate/closeup/howToCloseup',
    backgroundUrl: `@/assets/images/candidate/closeup/howToCloseupBg.svg`,
    description: 'Watch the video and learn how to easily navigate your way through this process.',
    heading: 'How to - Close-up',
    isShopCard: false,
    reversed: false,
  },
  {
    to: '/candidate/closeup/cvTemplates',
    backgroundUrl: `@/assets/images/candidate/closeup/close-up-cv-templates-bg.svg`,
    description: 'Choose a customized CV from our designed selection!',
    heading: 'Your CV templates',
    isShopCard: false,
    reversed: true,
  },
  {
    to: '/candidate/closeup/yourCloseup',
    description: 'Your work space, add your videos and link them to your CV!',
    heading: 'Your Close-up',
    isShopCard: false,
    backgroundUrl: `@/assets/images/candidate/closeup/your-close-up-bg.svg`,
    reversed: false,
  },
])
</script>
