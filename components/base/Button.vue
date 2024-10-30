<template>
  <PrimeButton
    loadingIcon="iconify prime-spinner text-sm animate-spin"
    pt:label="font-normal"
    :pt:root="
      ({ props }: ButtonPassThroughMethodOptions<any>) => ({
        class: [
          {
            'text-white bg-secondary-500 hover:bg-secondary-600 border-secondary-500':
              props.severity === 'secondary' && !props.text && !props.outlined && !props.plain,
          },
          {
            'min-w-36': !props.rounded,
          },
        ],
      })
    "
  >
    <slot />
  </PrimeButton>
</template>

<script setup lang="ts">
import type { ButtonPassThroughMethodOptions } from 'primevue/button'
</script>

<!-- Wrapping the primevue components helps us encapsulate them. 
 By default all props, attributes and values are passed down to root wrapped componenet -->
