<template>
  <div class="col-span-12">
    <BaseCard class="mb-6" pt:body:class="text-center">
      <template #content>
        <div class="text-3xl font-semibold">Close-Up</div>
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
import howToCloseUp from '~/assets/images/candidate/closeup/how-to-closeup-bg.svg?url'
import closeUpCvTemplates from '~/assets/images/candidate/closeup/close-up-cv-templates-bg.svg?url'
import yourCloseUp from '~/assets/images/candidate/closeup/your-close-up-bg.svg?url'

const closeupCards = computed((): CloseupCard[] => [
  {
    to: '/candidate/closeup/howToCloseup',
    backgroundUrl: howToCloseUp,
    description: 'Watch the video and learn how to easily navigate your way through this process.',
    heading: 'How to - Close-up',
    isShopCard: false,
    reversed: false,
  },
  {
    to: '/candidate/closeup/cvTemplates',
    backgroundUrl: closeUpCvTemplates,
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
    backgroundUrl: yourCloseUp,
    reversed: false,
  },
])
</script>
