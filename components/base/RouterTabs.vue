<template>
  <div class="flex flex-row items-start">
    <NuxtLink
      v-for="(tab, index) in props.tabs"
      :key="index"
      class="p-7 text-2xl text-surface-700"
      activeClass="border-b-2 !border-primary-500 !text-primary-500"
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
