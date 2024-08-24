<template>
  <div class="flex flex-col flex-grow sm:flex-row sm:items-start">
    <NuxtLink
      v-for="(tab, index) in props.tabs"
      :key="index"
      class="p-2 sm:p-7 text-lg sm:text-2xl text-surface-700 text-center sm:text-left"
      activeClass="bg-primary-500 text-white sm:bg-white sm:border-b-2 sm:!border-primary-500 sm:!text-primary-500"
      :to="tab.to"
      replace
      >{{ tab.text }}</NuxtLink
    >
  </div>
</template>

<script setup lang="ts">
import type { BaseRouterTab } from '~/ts/types/general.types'

const props = defineProps<{
  tabs: BaseRouterTab[]
}>()
</script>
