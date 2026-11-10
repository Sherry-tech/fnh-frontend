<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-100">
    <div class="w-full max-w-md rounded-lg bg-white p-0 shadow-lg">
      <!-- Top Illustration (replace src with actual asset if available) -->
      <div class="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-t-lg">
        <!-- Example SVG/IMG, replace with actual asset if needed -->
        <img :src="selectedPlan.img" class="h-full w-full" />
      </div>
      <!-- Order Summary Content -->
      <div class="px-8 py-6">
        <div class="text-center text-2xl font-bold text-primary-500">{{ planName }}</div>
        <div class="mb-6 text-center text-2xl font-bold text-secondary-500">
          {{ $t('recruiter.products.orderSummary.title') }}
        </div>
        <div class="mb-1 flex items-center justify-between">
          <div class="text-xl font-medium text-secondary-500">{{ planName }}</div>
          <div class="text-xl font-medium text-secondary-500">{{ totalPrice.toFixed(2) }} €</div>
        </div>
        <div class="mb-4 border-b border-gray-700 pb-1 text-sm text-gray-400">
          {{ $t('recruiter.products.orderSummary.subscription') }}
        </div>
        <div class="mb-1 flex justify-between text-gray-700">
          <span class="text-base">
            {{
              isYearly
                ? $t('recruiter.products.orderSummary.yearlyNet')
                : $t('recruiter.products.orderSummary.monthlyNet')
            }}
          </span>
          <span class="text-base">{{ netPrice.toFixed(2) }} €</span>
        </div>
        <div class="mb-2 flex justify-between text-gray-700">
          <span class="text-base">{{ $t('recruiter.products.orderSummary.rebate') }}</span>
          <span class="text-base">{{ discount.toFixed(2) }} €</span>
        </div>
        <div class="mb-2 flex justify-between text-gray-700">
          <span class="text-base">{{ $t('recruiter.products.orderSummary.addedTax') }}</span>
          <span class="text-base">{{ tax.toFixed(2) }} €</span>
        </div>
        <div class="mb-4 flex justify-between text-gray-700">
          <span class="text-base">
            {{
              isYearly
                ? $t('recruiter.products.orderSummary.yearlyFee')
                : $t('recruiter.products.orderSummary.monthlyFee')
            }}
          </span>
          <span class="text-base">{{ totalPrice.toFixed(2) }} €</span>
        </div>

        <div class="mt-8 flex justify-between">
          <BaseButton size="small" @click="handleBack">{{ $t('global.general.back') }}</BaseButton>
          <BaseButton severity="secondary" size="small" @click="startSubscription" :disabled="loading">
            <span v-if="!loading">{{ $t('recruiter.products.buy') }}</span>
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useProductStore } from '~/stores/productStore'
import { useRecruiterStore } from '~/stores/recruiterStore'

const productStore = useProductStore()
const recruiterStore = useRecruiterStore()
const { recruiterInfo } = storeToRefs(recruiterStore)
const { selectedPlan } = storeToRefs(productStore)
const { t } = useI18n()

const netPrice = ref(0)
const tax = ref(0)
const discount = ref(0)
const totalPrice = ref(0)
const loading = ref(false)

const calculate = () => {
  // Fallbacks for demo, replace with actual plan structure as needed
  const price = selectedPlan.value?.price || 202
  netPrice.value = price / 1.19
  tax.value = netPrice.value * 0.19
  discount.value = 0 // If you have discount logic, update here
  totalPrice.value = netPrice.value - discount.value + tax.value
}

onMounted(() => {
  calculate()
})

const planName = computed(() => {
  return productDisplayName(selectedPlan.value?.name || 'Jobcode Pro', t)
})

// `price` is the amount for the chosen interval (RecruiterProductCard `priceTab`), so a yearly
// plan must not be labelled as a monthly fee.
const isYearly = computed(() => selectedPlan.value?.interval === 'yearly')

const handleBack = () => {
  productStore.updateStep('product')
}

const startSubscription = async () => {
  if (!selectedPlan.value || !recruiterInfo.value) return
  loading.value = true
  try {
    const data = {
      planId: selectedPlan.value.planId,
      firstName: recruiterInfo.value.firstName,
      lastName: recruiterInfo.value.lastName,
      subscriberEmail: recruiterInfo.value.email,
      addressLine_1: '',
      addressLine_2: '',
      returnUrl: `${window.location.origin}/recruiter/products?approved=true`,
      cancelUrl: `${window.location.origin}/recruiter/products?cancelled=true`,
    }
    const res = await productStore.createSubscription(data)
    window.location.href = res.Approval
  } catch (e) {
    // handle error (optional: show toast)
  } finally {
    loading.value = false
  }
}
</script>
