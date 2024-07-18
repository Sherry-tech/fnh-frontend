<template>
  <div v-auto-animate class="w-full relative">
    <p class="absolute -top-4 left-4 z-10 bg-white px-2 text-sm text-surface-700">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
    <PrimeSelect
      :id="name"
      v-model="value"
      size="small"
      :options="options"
      :optionLabel="optionLabel || 'label'"
      :placeholder="placeholder"
      class="w-full border-2 text-sm shadow-none"
      :invalid="!!errorMessage"
    />
    <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const props = defineProps<{
  name: string
  options: { label: string; value: string }[]
  optionLabel?: string
  label?: string
  placeholder?: string
  required?: boolean
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => props.name, undefined, { syncVModel: true })
</script>
