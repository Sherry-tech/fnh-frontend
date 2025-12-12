<template>
  <div class="col-span-12">
    <BaseCard class="mb-6">
      <template #content>
        <div class="py-2 text-center text-4xl font-medium">{{ $t('recruitingSearch.heading') }}</div>
      </template>
    </BaseCard>

    <div class="mb-6 grid grid-cols-1 grid-rows-3 gap-6 md:grid-cols-3 md:grid-rows-1 md:gap-6">
      <template v-for="(RSCard, index) in cards" :key="index">
        <div class="relative">
          <CandidateCloseupCard v-bind="RSCard" />
        </div>
      </template>
    </div>

    <div>
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import CandidateCloseupCard from '~/components/CandidateCloseupCard.vue'
import type { RSCard } from '~/ts/types/recruitingSearch.types'
const { t } = useI18n()

const cards = computed((): RSCard[] => [
  {
    to: '/recruiter/recruitingSearch/search',
    backgroundUrl: '/recruiter/recruitingSearch/RS.svg',
    description: t('recruitingSearch.searchCardDes'),
    heading: t('recruitingSearch.searchCardHeading'),
    largeImg: true,
    imgCenter: true,
  },
  {
    to: '/recruiter/recruitingSearch/favorites',
    backgroundUrl: '/recruiter/recruitingSearch/fav.svg',
    description: t('recruitingSearch.favCardDes'),
    heading: t('recruitingSearch.favCardHeading'),
    reversed: true,
    largeImg: true,
  },
  // {
  //   to: '/recruiter/recruitingSearch/subscription',
  //   description: t('recruitingSearch.subscriptionCardDes'),
  //   heading: t('recruitingSearch.subscriptionCardHeading'),
  //   backgroundUrl: '/recruiter/recruitingSearch/subscription.svg',
  //   imgRT: true,
  //   largeImg: true,
  // },
])
</script>
