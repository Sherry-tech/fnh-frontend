<template>
  <div class="w-full">
    <PrimeSelect
      :id="name"
      v-model="value"
      :options="options"
      :optionLabel="optionLabel"
      :placeholder="placeholder"
      class="w-full"
      :invalid="!!errorMessage"
    />
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const props = defineProps<{
  name: string
  options: { label: string; value: string }[]
  optionLabel: string
  placeholder?: string
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => props.name, undefined, { syncVModel: true })
</script>
