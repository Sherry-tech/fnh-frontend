<script setup lang="ts">
import PrimeStep from 'primevue/step'

defineSlots<{
  default(props: { value: number | string; a11yAttrs: any; activateCallback: () => void }): any
}>()
</script>

<template>
  <PrimeStep v-bind="$attrs" v-slot="slotProps">
    <slot v-bind="slotProps" />
  </PrimeStep>
</template>
