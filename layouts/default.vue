<template>
  <div class="bg-surface-50 -z-10">
    <!-- <PrimeMenubar :model="items" pt:root="rounded-none bg-secondary text-red-400" ></PrimeMenubar> -->
    <slot />
    <LayoutFooter/>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// // @ts-ignore
// import { palette, $dt } from '@primevue/themes';

// let colors = palette('#FABC60')

// console.log(colors)

let toggleColorScheme = () => document.body.classList.toggle('p-dark')

let applyCiColor = () => {
  useCssVar('--secondary-color').value = 'lightcoral'
  useCssVar('--primary-color-500').value = 'mediumpurple'
}

let applyDefaultColor = () => {
  useCssVar('--secondary-color').value = '#248291'
  useCssVar('--primary-color-500').value = '#FABC60'
}

const items = ref([
  {
    label: 'Home',
    icon: 'pi pi-home',
    url: '/',
  },
  {
    label: 'CI color',
    icon: 'pi pi-palette',
    command: applyCiColor
  },
  {
    label: 'Default color',
    icon: 'pi pi-palette',
    command: applyDefaultColor
  },
  // {
  //   label: 'Projects',
  //   icon: 'pi pi-search',
  //   items: [
  //     {
  //       label: 'Components',
  //       icon: 'pi pi-bolt',
  //     },
  //     {
  //       label: 'Templates',
  //       icon: 'pi pi-palette',
  //       items: [
  //         {
  //           label: 'Apollo',
  //           icon: 'pi pi-palette',
  //         },
  //         {
  //           label: 'Ultima',
  //           icon: 'pi pi-palette',
  //         },
  //       ],
  //     },
  //   ],
  // },
  // {
  //   label: 'Contact',
  //   icon: 'pi pi-envelope',
  // },
])
</script>
