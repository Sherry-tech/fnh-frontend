<template>
  <div class="flex flex-grow flex-col flex-wrap md:flex-row md:items-start">
    <NuxtLink
      v-for="(tab, index) in props.tabs"
      :key="index"
      class="p-3 text-center text-xl text-surface-700 md:p-7 md:text-left md:text-2xl"
      activeClass="bg-primary-500 text-white md:bg-white md:border-b-2 md:!border-primary-500 md:!text-primary-500"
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
