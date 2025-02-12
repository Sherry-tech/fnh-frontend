<template>
  <div class="col-span-12">
    <BaseCard class="mb-6">
      <template #content>
        <div class="py-2 text-center text-4xl font-medium">
          Close-up {{ candidateDetails?.closeUpEnrollType || '' }}
        </div>
      </template>
    </BaseCard>

    <div class="mb-6 grid grid-cols-1 grid-rows-3 gap-6 md:grid-cols-3 md:grid-rows-1 md:gap-6">
      <template v-for="(closeupCard, index) in closeupCards" :key="index">
        <div class="relative">
          <CandidateCloseupCard v-bind="closeupCard" />
        </div>
      </template>
    </div>

    <div v-auto-animate class="min-h-screen">
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CloseupCard } from '~/ts/types/candidate.types'
const { candidateDetails } = storeToRefs(useCandidateStore())
const { t } = useI18n()
const closeupCards = computed((): CloseupCard[] => [
  {
    to: '/candidate/closeup/howToCloseup',
    backgroundUrl: '/candidate/closeup/how-to-closeup-bg.svg',
    description: t('CU.watchVideoGuide'),
    heading: t('CU.howToCloseUp'),
    isShopCard: false,
    reversed: false,
  },
  {
    to: '/candidate/closeup/cvTemplates',
    backgroundUrl: '/candidate/closeup/close-up-cv-templates-bg.svg',
    description: t('CU.chooseCV'),
    heading: t('CU.cvTemplates'),
    isShopCard: false,
    reversed: true,
  },
  {
    to: '/candidate/closeup/yourCloseup',
    description: t('CU.workspaceVideos'),
    heading: t('CU.yourCloseUp'),
    isShopCard: false,
    backgroundUrl: '/candidate/closeup/your-close-up-bg.svg',
    reversed: false,
  },
])
</script>
