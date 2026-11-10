<template>
  <div v-if="!loading">
    <div class="mx-auto mb-8 max-w-96">
      <RecruiterProductSteps :current-step="step" />
    </div>
    <RecruiterProductOptions v-if="step === 'product'" />
    <RecruiterOrderSummary v-if="step === 'purchase'" />
  </div>
  <div v-else class="flex h-screen items-center justify-center">
    <Loading />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useProductStore } from '~/stores/productStore'
import { useRecruiterStore } from '~/stores/recruiterStore'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import RecruiterProductSteps from '~/components/RecruiterProductSteps.vue'
import RecruiterProductOptions from '~/components/RecruiterProductOptions.vue'
import RecruiterOrderSummary from '~/components/RecruiterOrderSummary.vue'
import BaseLoading from '~/components/base/ProgressSpinner.vue'

const productStore = useProductStore()
const recruiterStore = useRecruiterStore()
const { step } = storeToRefs(productStore)
const { getInfo } = recruiterStore
const { isCI } = storeToRefs(recruiterStore)
const { getSubscriptionDetails, updateSubscription, updatePlans } = productStore

const loading = ref(false)
const route = useRoute()
const { showSuccess } = useMetruToast()
const { t } = useI18n()

watch(isCI, newVal => {
  console.log('newVal: ', newVal)
  if (newVal) {
    console.log('REDIRECTING ')
    navigateTo('/recruiter/jobManagement')
  }
})

onMounted(async () => {
  try {
    loading.value = true
    await getInfo()
    await updatePlans()
    loading.value = false
    if (route.query.approved && route.query.subscription_id) {
      await updateSubscription({
        status: 'APPROVED',
        subscriptionId: route.query.subscription_id,
      })
      // You can replace this with your preferred notification system
      showSuccess({
        message: t('recruiter.products.subscriptionSuccess'),
      })
      await getSubscriptionDetails(route.query.subscription_id as string)
      await getInfo()
      // Clear the query parameters
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  } catch (e) {
    console.error('Error in onMounted:', e)
    loading.value = false
  }
})
</script>
