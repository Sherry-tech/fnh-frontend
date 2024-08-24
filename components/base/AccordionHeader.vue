<template>
  <PrimeAccordionHeader
    pt:toggleicon:class="text-white"
    :pt:root="
      ({ context }: AccordionHeaderPassThroughMethodOptions) => ({
        class: [{ 'bg-primary-500 rounded-b-none': context.active }, 'text-xl font-normal text-white bg-secondary-500 rounded-lg'],
      })
    "
  >
    <slot />
  </PrimeAccordionHeader>
</template>

<script setup lang="ts">
import type { AccordionHeaderPassThroughMethodOptions } from 'primevue/accordionheader'
</script>
