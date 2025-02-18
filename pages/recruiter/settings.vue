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
  { to: '/recruiter/settings/account', text: t('recruiter.settings.account') },
  { to: '/recruiter/settings/userManagement', text: t('recruiter.settings.userManagement') },
  { to: '/recruiter/settings/company', text: t('recruiter.settings.company') },
  { to: '/recruiter/settings/notifications', text: t('recruiter.settings.notifications') },
])
</script>
