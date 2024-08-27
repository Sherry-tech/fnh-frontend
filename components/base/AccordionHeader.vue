<template>
  <PrimeAccordionHeader
    pt:toggleicon:class="text-white text-base w-6 min-w-6"
    :pt:root="
      ({ context }: AccordionHeaderPassThroughMethodOptions) => ({
        class: [[context.active ?  'bg-primary-500 rounded-lg rounded-b-none':  'bg-secondary-500 rounded-lg'], 'text-xl font-normal text-white'],
      })
    "
  >
    <slot />
  </PrimeAccordionHeader>
</template>

<script setup lang="ts">
import type { AccordionHeaderPassThroughMethodOptions } from 'primevue/accordionheader'
</script>
