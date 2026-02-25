<template>
  <BaseDialog v-model:visible="show" class="w-full md:w-1/3">
    <template #container>
      <div class="p-6 text-center">
        <h1 class="mb-4 text-xl font-semibold">
          {{ $t('You seem to be using an unsupported browser.') }}
        </h1>
        <p class="mb-4">
          {{ $t('To get the best interview experience with Find & Hire, please use one of the following browsers.') }}
        </p>
        <p class="mb-4">
          {{ $t('Make sure you are using the latest version of your browser.') }}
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

const [show, toggleShow] = useToggle()

defineProps<{
  compatibleBrowserList?: CompatibleBrowserList
}>()

defineExpose({
  toggleShow,
})
</script>
