<template>
  <div class="min-h-screen w-screen bg-surface-100">
    <Navbar public />
    <slot />
    <Footer />
  </div>
</template>

<script setup lang="ts">
// // @ts-ignore
// import { palette, $dt } from '@primevue/themes';

// let colors = palette('#FABC60')

// console.log(colors)

// const toggleColorScheme = () => document.body.classList.toggle('p-dark')
</script>
