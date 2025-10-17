<template>
  <div v-auto-animate class="w-full" :class="{ 'grid grid-cols-6 items-center gap-2': labelPosition === 'left' }">
    <p v-if="label" class="font-semibold text-surface-700" :class="labelPosition === 'left' ? 'col-span-2' : 'mb-3'">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
    <div v-auto-animate :class="{ 'col-span-4': labelPosition === 'left' }">
      <PrimeIconField>
        <PrimeInputText
          :id="name"
          v-model="value"
          :type="showPassword ? 'text' : type"
          :placeholder="placeholder"
          class="w-full shadow-none"
          v-bind="$attrs"
          :invalid="!!errorMessage"
        />
        <PrimeInputIcon v-if="type === 'password'" @click="toggleVisibility">
          <BaseIcon class="hover:cursor-pointer" :class="showPassword ? 'prime-eye' : 'prime-eye-slash'" />
        </PrimeInputIcon>
      </PrimeIconField>
      <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const {
  name = '',
  type = '',
  placeholder = '',
} = defineProps<{
  name: string
  type: string
  label?: string
  placeholder?: string
  required?: boolean
  labelPosition?: 'top' | 'left'
}>()

const showPassword = ref(false)

const toggleVisibility = () => {
  showPassword.value = !showPassword.value
}

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => name, undefined, { syncVModel: true })
</script>
