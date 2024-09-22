<template>
  <BaseCard>
    <template #content>
      <div class="text-center text-2xl font-bold">Step {{ step }} of 3 - {{ productSteps[step - 1].name }}</div>
    </template>
  </BaseCard>
  <div class="flex flex-col justify-center">
    <BaseStepper :value="step" pt:root:class="flex justify-center">
      <BaseStepList pt:root:class="my-8 flex flex-row items-center justify-center  w-unset md:w-[450px]">
        <template v-for="(productStep, indx) in productSteps">
          <BaseStep :value="indx + 1" asChild>
            <div class="flex flex-row gap-2" :class="[indx === 1 ? '!flex-1' : '']">
              <BaseDivider v-if="indx == 1" />
              <div class="flex flex-col items-center justify-center">
                <div class="inline-flex flex-col items-center justify-center border-0 bg-transparent">
                  <span
                    :class="[
                      'flex h-16 w-16 items-center justify-center rounded-full border-2',
                      {
                        'border-secondary-500 bg-secondary-500 text-primary-contrast': indx + 1 <= step,
                        'border-surface-200 dark:border-surface-700': indx + 1 > step,
                      },
                    ]"
                  >
                    <img :src="productStep.iconUrl" :alt="productStep.name" class="h-6 w-6" />
                  </span>
                  <span class="text-2xl text-[#49505b]" :class="[indx + 1 === step ? 'text-secondary-500' : '']">{{
                    productStep.name
                  }}</span>
                </div>
              </div>
              <BaseDivider v-if="indx == 1" />
            </div>
          </BaseStep>
        </template>
      </BaseStepList>
    </BaseStepper>
    <CloseupProductDetails v-if="step === 1" @changeStep="handleStepChange" :product="product" />

    <CloseupProductPurchase v-if="step === 2" @changeStep="handleStepChange" :product="product" />

    <CloseupProductPayment v-if="step === 3" @changeStep="handleStepChange" :product="product" />
  </div>
</template>

<script setup lang="ts">
import type { CloseupProduct } from '~/ts/types/closeup.types'

const step = ref<number>(1)

const handleStepChange = (newStep: number) => {
  console.log('newStep: ', newStep)
  step.value = newStep
}

const props = defineProps<{
  product: CloseupProduct
}>()

const productSteps = computed(() => {
  return [
    {
      name: 'product',
      iconUrl: '/_nuxt/assets/images/candidate/closeup/cursorIcon.svg',
    },
    {
      name: 'purchase',
      iconUrl: '/_nuxt/assets/images/candidate/closeup/cartIcon.svg',
    },
    {
      name: 'payment',
      iconUrl: '/_nuxt/assets/images/candidate/closeup/creditCardIcon.svg',
    },
  ]
})
</script>
