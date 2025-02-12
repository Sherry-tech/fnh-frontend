<template>
  <BaseCard class="mx-auto md:w-[450px]">
    <template #content>
      <div class="mx-7 mb-5 rounded-md border-2 border-gray-300 p-5">
        <div class="mb-10 text-2xl text-gray-600">{{ $t('CU.orderSummary') }}</div>
        <div class="mb-5 flex justify-between text-secondary-500">
          <div class="text-3xl" v-html="product.name"></div>
          <div class="text-3xl">{{ totalPrice }} €</div>
        </div>
        <hr />
        <div class="my-3 flex justify-between text-[#49505b]">
          <div>{{ $t('CU.Baseprice') }}</div>
          <div>{{ cartInfo?.subTotal }} €</div>
        </div>
        <div class="mb-3 flex justify-between text-[#49505b]">
          <div>Rebate value</div>
          <div>{{ cartInfo?.discountAmount }} €</div>
        </div>
        <div class="mb-3 flex justify-between text-[#49505b]">
          <div>{{ $t('CU.tax') }}</div>
          <div>{{ cartInfo?.vatAmount }} €</div>
        </div>
      </div>
      <hr />
      <div class="mx-7 my-5">
        <div class="mb-2 text-left text-2xl text-[#49505b]">{{ $t('CU.payment') }}</div>
        <div class="mb-2 rounded-md border-2 border-gray-300 px-4 py-7" v-for="payment in paymentMethods">
          <div class="flex items-center justify-between">
            <div class="flex items-center justify-start">
              <img
                :width="110 / payment.images.length"
                :src="image"
                alt="paypal-logo"
                v-for="image in payment.images"
              />
            </div>
            <h4>{{ payment.heading }}</h4>
          </div>
        </div>
      </div>
      <div class="m-5 flex flex-row flex-nowrap justify-between">
        <BaseButton @click="emit('changeStep', 1)">{{ $t('global.general.back') }}</BaseButton>
        <BaseButton severity="secondary" :loading="loading" @click="nextStep" :label="$t('global.general.next')" />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { CloseupProduct } from '~/ts/types/closeup.types'
const emit = defineEmits(['changeStep'])
const CUStore = useCloseupStore()
const { cartInfo } = storeToRefs(CUStore)
const loading = ref<boolean>(false)
const totalPrice = computed(() => {
  return (+cartInfo.value?.subTotal! + +cartInfo.value?.vatAmount!).toFixed(2)
})
const props = defineProps<{
  product: CloseupProduct
}>()
const auth = useAuthStore()

const paymentMethods = computed(() => {
  return [
    {
      heading: 'Connect with Paypal',
      images: ['/candidate/closeup/paypal.svg'],
    },
    {
      heading: 'Debit Card',
      images: ['/candidate/closeup/sepa.svg'],
    },
    {
      heading: 'Credit card',
      images: ['/candidate/closeup/visa.svg', '/candidate/closeup/master.svg'],
    },
  ]
})

onMounted(() => {
  console.log('mounted purchase')
})

const createPaypalResource = async () => {
  let paypalResource = {
    candidateemail: auth.userEmail,
    discountamt: cartInfo.value!.discountAmount,
    taxamount: cartInfo.value!.vatAmount,
    totalpayable: `${Number(cartInfo.value!.subTotal) + Number(cartInfo.value!.vatAmount)}`,
    subtotal: `${Number(cartInfo.value!.subTotal) + Number(cartInfo.value!.vatAmount)}`,
    returnurl: `${window.location.origin}/candidate/closeupConfirmPayment`,
    cancelurl: `${window.location.origin}/candidate/closeupShop/closeupBasic`,
    vouchercode: cartInfo.value!.vouchercode,
    closeupenrolltype: cartInfo.value!.closeupenrolltype,
    item1cost: `${Number(cartInfo.value!.subTotal) + Number(cartInfo.value!.vatAmount) + Number(cartInfo.value!.discountAmount)}`,
  }
  return await CUStore.createPaypalResource(paypalResource)
}

const nextStep = async () => {
  try {
    loading.value = true
    await createPaypalResource()
    emit('changeStep', 3)
    loading.value = false
  } catch (e) {
    console.log('error:', e)
  }
}
</script>
