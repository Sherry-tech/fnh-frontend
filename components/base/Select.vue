<template>
  <div v-auto-animate class="w-full" :class="{ 'grid grid-cols-6 items-center gap-2': labelPosition === 'left' }">
    <p v-if="label" class="col-span-2 font-semibold text-surface-700" :class="{ 'mb-3': labelPosition !== 'left' }">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
    <PrimeSelect
      v-bind="$attrs"
      :id="name"
      v-model="value"
      :options="options"
      :optionLabel="optionLabel || 'label'"
      :optionValue="optionValue || undefined"
      :placeholder="placeholder"
      class="col-span-4 w-full shadow-none"
      :invalid="!!errorMessage"
    />
    <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
import type { SelectValue } from '~/ts/types/general.types'
const props = defineProps<{
  name: string
  options: SelectValue[]
  optionLabel?: string
  optionValue?: string
  label?: string
  placeholder?: string
  required?: boolean
  labelPosition?: 'top' | 'left'
  initialValue?: string | undefined // Add this prop
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => props.name, undefined, {
  syncVModel: true,
  initialValue: props.initialValue,
})
</script>
