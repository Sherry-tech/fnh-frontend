<template>
  <div class="col-span-12">
    <BaseCard class="mb-6" pt:body="p-0 gap-0" pt:caption="gap-0">
      <template #content>
        <BaseRouterTabs :tabs="tabs" />
      </template>
    </BaseCard>

    <div v-auto-animate>
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BaseRouterTab } from '~/ts/types/general.types'

const { t } = useI18n()

const tabs = computed((): BaseRouterTab[] => [
  { to: '/candidate/faq/closeup', text: t('closeupFaq.title') },
  { to: '/candidate/faq/candidateProfile', text: t('candidateProfileFaq.title') },
  { to: '/candidate/faq/jobInterview', text: t('jobInterviewFaq.title') },
  { to: '/candidate/faq/metruJobs', text: t('metruJobsFaq.title') },
])
</script>
