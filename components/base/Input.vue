<template>
  <div v-auto-animate class="w-full">
    <PrimeIconField>
      <PrimeInputText
        :id="name"
        v-model="value"
        :type="showPassword ? 'text' : type"
        :placeholder="placeholder"
        class="w-full shadow-none"
        :invalid="!!errorMessage"
      />
      <PrimeInputIcon
        v-show="type === 'password'"
        class="pi hover:cursor-pointer"
        :class="showPassword ? 'pi-eye' : 'pi-eye-slash'"
        @click="toggleVisibility"
      />
    </PrimeIconField>
    <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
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
  placeholder?: string
}>()

const showPassword = ref(false)

const toggleVisibility = () => {
  showPassword.value = !showPassword.value
}

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => name, undefined, { syncVModel: true })
</script>
