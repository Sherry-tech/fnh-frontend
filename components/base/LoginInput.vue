<template>
  <div v-auto-animate class="relative w-full">
    <p class="absolute -top-4 left-4 z-10 bg-white px-2 text-sm text-surface-700">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
    <PrimeIconField>
      <PrimeInputText
        :id="name"
        v-model="value"
        size="small"
        :type="showPassword ? 'text' : type"
        :placeholder="placeholder"
        class="w-full border-2 shadow-none"
        :invalid="!!errorMessage"
      />
      <PrimeInputIcon
        v-show="type === 'password'"
        class="absolute top-0 m-0 flex h-full items-center justify-center"
        @click="toggleVisibility"
      >
        <BaseIcon class="hover:cursor-pointer" :class="showPassword ? 'prime-eye' : 'prime-eye-slash'" />
      </PrimeInputIcon>
    </PrimeIconField>
    <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  name: string
  type: string
  label?: string
  placeholder?: string
  required?: boolean
}>()

const showPassword = ref(false)

const toggleVisibility = () => {
  showPassword.value = !showPassword.value
}

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => props.name, undefined, { syncVModel: true })
</script>
