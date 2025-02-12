<template>
  <PrimeCarousel
    :value="value"
    class="relative"
    pt:indicatorButton="rounded-full"
    pt:indicatorList="absolute bottom-0 w-full"
    pt:pcPrevButton:root="bg-primary-500 text-white md:mr-6"
    pt:pcNextButton:root="bg-primary-500 text-white md:ml-6"
  >
    <template v-if="$slots['header']" #header><slot name="header" /></template>
    <template v-if="$slots['empty']" #empty><slot name="empty" /></template>
    <template #item="slotProps: { data: T; index: number }">
      <slot v-if="slotProps" name="item" v-bind="slotProps" />
    </template>
  </PrimeCarousel>
</template>

<script setup lang="ts" generic="T">
defineProps<{
  value: T[] | undefined
}>()
</script>
