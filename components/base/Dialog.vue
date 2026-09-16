<template>
  <PrimeDialog
    :header="' '"
    pt:root="!m-4 max-w-[calc(100vw-2rem)]"
    pt:title="text-center w-full"
    pt:mask:class="backdrop-blur-sm !pointer-events-auto"
    blockScroll
  >
    <slot />
    <template v-if="$slots['container']" #container>
      <slot name="container" />
    </template>
    <template v-if="$slots['footer']" #footer>
      <slot name="footer" />
    </template>
  </PrimeDialog>
</template>

<script setup lang="ts"></script>
