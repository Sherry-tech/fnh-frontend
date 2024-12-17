<template>
  <PrimeCarousel :value="value">
    <template v-if="$slots['header']" #header><slot name="header" /></template>
    <template v-if="$slots['empty']" #empty><slot name="empty" /></template>
    <template #item="slotProps: { data: T, index: number }">
      <slot v-if="slotProps" name="item" v-bind="slotProps" />
    </template>
  </PrimeCarousel>
</template>

<script setup lang="ts" generic="T">
defineProps<{
  value: T[] | undefined
}>()
</script>
