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
  { to: '/candidate/settings/account', text: t('candidate.settings.account') },
  { to: '/candidate/settings/notification', text: t('candidate.settings.notifications') },
])
</script>
