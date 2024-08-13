<template>
  <PrimeSelect
    v-bind="$attrs"
    :id="name"
    v-model="value"
    :options="options"
    :optionLabel="optionLabel || 'label'"
    :placeholder="placeholder"
    class="w-full"
    :invalid="!!errorMessage"
    :loading="loading"
  />
  <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const props = defineProps<{
  name: string
  options: { label: string; value: string }[]
  optionLabel?: string
  placeholder?: string
  loading?: boolean
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => props.name, undefined, { syncVModel: true })
</script>
