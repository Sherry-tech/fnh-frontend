<template>
  <div class="flex w-full items-center">
    <PrimeCheckbox
      v-model="value"
      :inputId="name"
      :name="name"
      binary
      pt:root="relative -top-1"
      pt:box="w-5 h-5"
      :invalid="(!value && meta.dirty) || !!errorMessage"
    />
    <label
      :for="name"
      class="ml-3 font-normal leading-4"
      :class="{ 'text-red-400': (!value && meta.dirty) || !!errorMessage }"
    >
      <!-- eslint-disable vue/no-v-html -->
      <small class="styled-links" v-html="message" />
      <!-- eslint-enable -->
    </label>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const { name = '', message = '' } = defineProps<{
  name: string
  message: string
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, meta, errorMessage } = useField<boolean>(() => name, undefined, {
  syncVModel: true,
  type: 'checkbox',
})
</script>

<style lang="scss">
.styled-links a {
  @apply text-surface-700 underline;
}
</style>
