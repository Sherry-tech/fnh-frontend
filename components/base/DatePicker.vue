<template>
  <div v-auto-animate class="w-full" :class="{ 'grid grid-cols-6 items-center gap-2': labelPosition === 'left' }">
    <p v-if="label" class="col-span-2 font-semibold text-surface-700" :class="{ 'mb-3': labelPosition !== 'left' }">
      {{ label }}<span class="ml-1 text-primary-500">{{ required ? '*' : '' }}</span>
    </p>
    <div v-auto-animate class="col-span-4">
      <PrimeDatePicker
        v-bind="$attrs"
        :id="name"
        v-model="value"
        :placeholder="placeholder"
        class="w-full shadow-none"
        :invalid="!!errorMessage"
        showIcon
        :manualInput="false"
        :maxDate="maxDate || $dayjs().toDate()"
        iconDisplay="input"
        pt:panel="min-w-80"
        pt:monthview="text-center"
        pt:month="m-[0.5%] w-1/5 py-2 rounded-full"
        :hideOnRangeSelection="true"
      >
        <template #footer>
          <div
            v-if="$attrs.selectionMode === 'range'"
            class="mx-auto my-2 flex items-center justify-center gap-2 text-center"
          >
            <p class="rounded-lg bg-surface-100 p-2 text-xs sm:text-base">
              {{ Array.isArray(value) && value?.[0] ? $dayjs(value[0]).format('MM/YYYY') : $t('global.datePicker.startPeriod') }}
            </p>
            <span>{{ $t('global.datePicker.to') }}</span>
            <p class="rounded-lg bg-surface-100 p-2 text-xs sm:text-base">
              {{ Array.isArray(value) && value?.[1] ? $dayjs(value[1]).format('MM/YYYY') : $t('global.datePicker.endPeriod') }}
            </p>
          </div>
        </template>
      </PrimeDatePicker>
      <small v-if="!!errorMessage" class="text-red-400">{{ errorMessage }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
const { name = '', placeholder = '' } = defineProps<{
  name: string
  label?: string
  placeholder?: string
  required?: boolean
  maxDate?: Date
  labelPosition?: 'top' | 'left'
}>()

// The `name` is returned in a function because we want to make sure it stays reactive
// If the name changes you want `useField` to be able to pick it up
const { value, errorMessage } = useField<Date | Date[] | (Date | null)[] | null | undefined>(() => name, undefined, { syncVModel: true })
</script>
