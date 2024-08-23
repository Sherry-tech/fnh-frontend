<template>
  <PrimeTimeline
    :value="value"
    pt:eventOpposite="flex-grow-0 basis-16 sm:basis-32 p-0"
    pt:eventContent="pr-0 pl-2 sm:pl-6"
    pt:eventMarker="w-6 h-6 border-4"
    pt:eventConnector="bg-secondary-500"
  >
    <template #opposite="slotProps: { item: T }">
      <slot name="opposite" v-bind="slotProps.item" />
    </template>
    <template #content="slotProps: { item: T }">
      <slot name="content" v-bind="slotProps.item" />
    </template>
  </PrimeTimeline>
</template>

<script setup lang="ts" generic="T">
defineProps<{
  value: T[] | undefined
}>()
</script>
