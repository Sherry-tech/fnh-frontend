<template>
  <BaseDialog v-model:visible="visible" modal :closable="false" :closeOnEscape="false" class="w-full md:w-1/3">
    <template #container>
      <div class="p-6 text-center">
        <h1 class="mb-4 text-xl font-semibold">
          {{
            isOutdated
              ? $t('Update your browser for the optimal interview experience.')
              : $t('You seem to be using an unsupported browser.')
          }}
        </h1>
        <p class="mb-4">
          {{
            isOutdated
              ? $t('Make sure you are using the latest version of your browser.')
              : $t('To get the best interview experience with Find & Hire, please use one of the following browsers.')
          }}
        </p>
        <div class="mb-4 flex justify-between gap-4">
          <!-- :href="item.downloadLink" -->
          <a
            v-for="browser in compatibleBrowserList"
            :href="browser.downloadLink"
            :key="browser.name"
            target="_blank"
            class="cursor-pointer"
          >
            <img :src="browser.img" :alt="browser.name" class="w-20" />
            <p class="mb-0">{{ browser.name }}</p>
          </a>
        </div>
        <p>{{ $t('Or you can use our mobile app.') }}</p>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import type { CompatibleBrowserList } from '~/ts/types/general.types'

const visible = defineModel<boolean>('visible', { default: false })

defineProps<{
  compatibleBrowserList?: CompatibleBrowserList
  isOutdated?: boolean
}>()
</script>
