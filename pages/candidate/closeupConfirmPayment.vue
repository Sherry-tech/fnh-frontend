<template>
  <BaseCard pt:content:class="text-center">
    <template #content>
      <h2 class="mb-3 mt-5 text-3xl">{{ $t('CU.confirmPurchaseHeading') }}</h2>
      <div class="px-10">
        <h1 class="mb-2 mt-5 text-4xl text-secondary-500">Close-up</h1>
        <div v-if="paypalResource" class="my-5 text-2xl text-black">
          {{ paypalResource.transactions[0].amount.total }}
          {{ ' ' }}
          {{ paypalResource.transactions[0].amount.currency }}
        </div>
        <NuxtLink to="/candidate/closeupShop/closeupBasic" class="text-xl text-secondary-500 underline">
          {{ $t('CU.changeProduct') }}
        </NuxtLink>
        <h4 v-if="paypalResource" class="mt-3 text-xl text-black">
          {{ $t('Payment method') }}:
          {{
            paypalResource.payer.payment_method.charAt(0).toUpperCase() + paypalResource.payer.payment_method.slice(1)
          }}
        </h4>
      </div>
      <div class="m-6 px-5 text-sm text-[#898e95]">
        {{ $t('CU.clickConfirmPurchase') }}
      </div>
      <BaseButton class="!w-auto" @click="confirm" :loading="loading"> {{ $t('CU.confirmPurchase') }} </BaseButton>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
const CUStore = useCloseupStore()
const { paypalResource, billingInfo } = storeToRefs(CUStore)
const route = useRoute()
const executeUrl = ref<string>('')
const auth = useAuthStore()
const loading = ref<boolean>()
const { showWarning, showSuccess } = useMetruToast()
const { t } = useI18n()

onMounted(() => {
  if (paypalResource.value) {
    executeUrl.value = paypalResource.value.links.filter(p => {
      return p.rel === 'execute'
    })[0].href
  }
})

const confirm = async () => {
  try {
    console.log('billing info', billingInfo.value)
    let paymentId = paypalResource.value?.id
    const executeInfo = {
      payerid: route.query.PayerID,
      href: executeUrl.value,
      paymentid: paymentId,
      language: billingInfo.value?.country.toLowerCase(),
      candidateemail: auth.userEmail,
    }

    console.log('exe info', executeInfo)
    loading.value = true
    await CUStore.executePaypalPayment(executeInfo)
    loading.value = false
    showSuccess({
      message: t('candidate.closeup.paymentSuccess'),
    })
    navigateTo('/candidate/closeupPaymentSuccess')
  } catch (e) {
    loading.value = false
    showWarning({
      message: t('candidate.closeup.paymentError'),
    })
    console.log('e: ', e)
  }
}
</script>
