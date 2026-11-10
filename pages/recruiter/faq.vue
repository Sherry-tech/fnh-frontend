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

// Content ported from metru-v1's recruiter FAQ (lang/<code>/recruiterFaq.json); the v1
// "Employer Branding" tab was disabled there for lack of content, so it is not ported.
const tabs = computed((): BaseRouterTab[] => [
  { to: '/recruiter/faq/jobcode', text: t('recruiterFaq.tabs.jobcode') },
  { to: '/recruiter/faq/jobAd', text: t('recruiterFaq.tabs.jobAd') },
  { to: '/recruiter/faq/jobvideo', text: t('recruiterFaq.tabs.jobvideo') },
  { to: '/recruiter/faq/candidateManagement', text: t('recruiterFaq.tabs.candidateManagement') },
  { to: '/recruiter/faq/recruitingSearch', text: t('recruiterFaq.tabs.recruitingSearch') },
  { to: '/recruiter/faq/settings', text: t('recruiterFaq.tabs.settings') },
])
</script>
