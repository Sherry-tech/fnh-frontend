<template>
  <div v-auto-animate class="relative w-full">
    <p class="absolute -top-4 left-4 z-10 bg-white px-2 text-sm text-surface-700">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
      <PrimePassword
        :id="name"
        v-model="value"
        size="small"
        :placeholder="placeholder"
        class="w-full border-2"
        :invalid="!!errorMessage"
      >
        <template #header>
          <div class="text-xm mb-4 font-semibold">Pick a password</div>
        </template>
        <template #footer>
          <PrimeDivider />
          <ul class="my-0 ml-2 pl-2 leading-normal list-disc">
            <li>At least one lowercase</li>
            <li>At least one uppercase</li>
            <li>At least one numeric</li>
            <li>Minimum 8 characters</li>
          </ul>
        </template>
      </PrimePassword>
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

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<string>(() => props.name, undefined, { syncVModel: true })
</script>
