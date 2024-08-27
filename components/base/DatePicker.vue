<template>
  <div v-auto-animate class="w-full" :class="{ 'grid grid-cols-6 items-center gap-2': labelPosition === 'left' }">
    <p v-if="label" class="col-span-2 font-semibold text-surface-700" :class="{ 'mb-3': labelPosition !== 'left' }">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
    <div class="col-span-4">
      <PrimeDatePicker
        v-bind="$attrs"
        :id="name"
        v-model="value"
        :placeholder="placeholder"
        class="w-full shadow-none"
        :invalid="!!errorMessage"
        showIcon
        iconDisplay="input"
      />
      <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const {
  name = '',
  placeholder = '',
} = defineProps<{
  name: string
  label?: string
  placeholder?: string
  required?: boolean
  labelPosition?: 'top' | 'left'
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => name, undefined, { syncVModel: true })
</script>
