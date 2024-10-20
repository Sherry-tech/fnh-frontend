<template>
  <PrimeCard v-bind="$attrs" pt:root="shadow-none overflow-hidden">
    <template #header>
      <slot name="header" />
    </template>
    <template #title>
      <slot name="title" />
    </template>
    <template #subtitle>
      <slot name="subtitle" />
    </template>
    <template #content>
      <slot name="content" />
    </template>
    <template #footer>
      <slot name="footer" />
    </template>
  </PrimeCard>
</template>
