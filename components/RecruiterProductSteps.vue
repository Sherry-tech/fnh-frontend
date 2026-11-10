<script setup lang="ts">
import { computed } from 'vue'
import Divider from 'primevue/divider'
import { useProductStore } from '~/stores/productStore'

const { step } = storeToRefs(useProductStore())

const stepMap: { [key: string]: number } = {
  product: 1,
  purchase: 2,
  payment: 3,
}

const activeStep = computed(() => stepMap[step.value] || 1)
</script>

<template>
  <BaseStepper :value="activeStep">
    <BaseStepList>
      <BaseStep v-slot="{ value, a11yAttrs }" asChild :value="1">
        <div class="flex flex-auto flex-row gap-2" v-bind="a11yAttrs.root">
          <button class="inline-flex flex-col gap-2 border-0 bg-transparent" v-bind="a11yAttrs.header">
            <span
              :class="[
                'inline-flex h-14 w-14 items-center justify-center rounded-full border-2',
                {
                  'border-primary-500 bg-primary-500 text-primary-contrast': parseInt(String(value), 10) <= activeStep,
                  'border-surface-200 dark:border-surface-700': parseInt(String(value), 10) > activeStep,
                },
              ]"
            >
              <i class="pi pi-shop" />
            </span>
            <span class="text-gray-500">{{ $t('recruiter.products.steps.product') }}</span>
          </button>
          <Divider />
        </div>
      </BaseStep>
      <BaseStep v-slot="{ value, a11yAttrs }" asChild :value="2">
        <div class="flex flex-auto flex-row gap-2 pl-2" v-bind="a11yAttrs.root">
          <button class="inline-flex flex-col gap-2 border-0 bg-transparent" v-bind="a11yAttrs.header">
            <span
              :class="[
                'inline-flex h-14 w-14 items-center justify-center rounded-full border-2',
                {
                  'border-primary bg-primary-500 text-primary-contrast': parseInt(String(value), 10) <= activeStep,
                  'border-surface-200 dark:border-surface-700': parseInt(String(value), 10) > activeStep,
                },
              ]"
            >
              <i class="pi pi-shopping-cart" />
            </span>
            <span class="text-gray-500">{{ $t('recruiter.products.steps.purchase') }}</span>
          </button>
          <Divider />
        </div>
      </BaseStep>
      <BaseStep v-slot="{ value, a11yAttrs }" asChild :value="3">
        <div class="flex flex-row pl-2" v-bind="a11yAttrs.root">
          <button class="inline-flex flex-col gap-2 border-0 bg-transparent" v-bind="a11yAttrs.header">
            <span
              :class="[
                'inline-flex h-14 w-14 items-center justify-center rounded-full border-2',
                {
                  'border-primary-500 bg-primary-500 text-primary-contrast': parseInt(String(value), 10) <= activeStep,
                  'border-surface-200 dark:border-surface-700': parseInt(String(value), 10) > activeStep,
                },
              ]"
            >
              <i class="pi pi-money-bill" />
            </span>
            <span class="text-gray-500">{{ $t('recruiter.products.steps.payment') }}</span>
          </button>
        </div>
      </BaseStep>
    </BaseStepList>
  </BaseStepper>
</template>
