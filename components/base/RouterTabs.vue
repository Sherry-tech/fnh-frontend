<template>
  <div class="flex flex-col flex-grow md:flex-row md:items-start">
    <NuxtLink
      v-for="(tab, index) in props.tabs"
      :key="index"
      class="p-3 md:p-7 text-xl md:text-2xl text-surface-700 text-center md:text-left"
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
