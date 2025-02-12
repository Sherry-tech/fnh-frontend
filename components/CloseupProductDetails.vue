<template>
  <div>
    <BaseCard pt:content:class="text-center" class="mx-auto md:w-[450px]">
      <template #content>
        <h2 class="text-3xl text-secondary-500" v-html="product.name" />

        <img class="mx-auto block" :src="product.iconUrl" alt="product-icon" />

        <div class="text-4xl text-secondary-500">{{ calculatedPrice }} <span class="currency-symbol">€</span></div>
        <div class="p-7">
          <div class="border-y-2 border-gray-300 py-4 text-center text-[16px]">
            {{ $t(product.features.title) }}
          </div>
          <ul class="mt-4 px-2 text-left">
            <li
              :class="`m-0 list-none bg-[url('/candidate/closeup/stepIcon.svg')] bg-[length:30px_30px] bg-left bg-no-repeat py-3 pl-14 text-[16px]`"
              v-for="feature in product.features.list"
              :key="feature"
            >
              <div>{{ $t(feature) }}</div>
            </li>
          </ul>
        </div>
        <div class="my-5 flex flex-row flex-nowrap justify-between">
          <div>
            <div class="flex flex-row flex-wrap items-center justify-center gap-2">
              <div class="w-[142px]">
                <BaseInput
                  type="text"
                  placeholder="Enter Voucher"
                  name="coupon"
                  :modelValue="coupon"
                  @update:modelValue="handleVoucherAdd"
                />
              </div>

              <BaseButton
                v-if="discountAmount === 0"
                :disabled="!coupon"
                class="!min-w-12"
                severity="secondary"
                @click="applyCoupon"
              >
                {{ $t('CU.apply') }}
              </BaseButton>
              <BaseButton v-if="discountAmount > 0 && !invalidVoucher" severity="danger" rounded @click="removeCoupon">
                {{ $t('global.general.remove') }}
              </BaseButton>
            </div>
          </div>
          <div>
            <BaseButton @click="nextStep" :loading="loading" severity="secondary">
              {{ $t('global.general.next') }}
            </BaseButton>
          </div>
        </div>
      </template>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import type { CloseupProduct } from '~/ts/types/closeup.types'
const emit = defineEmits(['changeStep'])

const props = defineProps<{
  product: CloseupProduct
}>()
const CUStore = useCloseupStore()
const { cartInfo } = storeToRefs(CUStore)
const VAT_PERCENTAGE = 19
const coupon = ref<string>('')
const CUEnrollType = ref<string>('Basic')
const discountAmount = ref<number>(0)
const updatedPrice = ref<number>(props.product.price)
const discountPercentage = ref<number>(0)
const totalBeforeDiscount = ref<number>(0)
const total = ref<number>(0)
const loading = ref<boolean>(false)
const subTotal = ref<number>(0)
const { showSuccess, showWarning } = useMetruToast()
const vatAmount = ref<number>(0)
const auth = useAuthStore()
const invalidVoucher = ref<boolean>(false)
const { $dayjs } = useNuxtApp()

const toAmount = (num: number) => {
  return parseFloat(`${Math.round(num * 100) / 100}`).toFixed(2)
}

const calculatedPrice = computed(() => {
  if (discountAmount.value) return toAmount(updatedPrice.value + vatAmount.value)
  return (props.product.price + vatAmount.value).toFixed(0)
})

const handleVoucherAdd = (val: string) => {
  coupon.value = val.toUpperCase()
}

onMounted(() => {
  findTotal()
})

const findTotal = () => {
  let productPrice = props.product.price
  CUEnrollType.value = props.product.closeupenrolltype

  // We store the productPrice in totalBeforeDiscount to send to Paypal API
  totalBeforeDiscount.value = productPrice

  discountAmount.value = parseFloat(((productPrice * discountPercentage.value) / 100).toFixed(2))

  productPrice = productPrice - discountAmount.value
  updatedPrice.value = productPrice

  //productPrice should never be under zero.
  if (productPrice < 0) productPrice = 0

  // Now, we only calculate the vatAmount from the total amount
  vatAmount.value = productPrice * (VAT_PERCENTAGE / 100)
  subTotal.value = productPrice

  return productPrice + vatAmount.value
}

const createPaypalResource = async () => {
  let paypalResource = {
    candidateemail: auth.userEmail,
    discountamt: cartInfo.value!.discountAmount,
    taxamount: cartInfo.value!.vatAmount,
    totalpayable: `${Number(cartInfo.value!.subTotal) + Number(cartInfo.value!.vatAmount)}`,
    subtotal: `${Number(cartInfo.value!.subTotal) + Number(cartInfo.value!.vatAmount)}`,
    returnurl: `${window.location.origin}/closeup-shop-v3?confirmPayment=true`,
    cancelurl: `${window.location.origin}/closeup-landing-v3`,
    vouchercode: cartInfo.value!.vouchercode,
    closeupenrolltype: cartInfo.value!.closeupenrolltype,
    item1cost: `${Number(cartInfo.value!.subTotal) + Number(cartInfo.value!.vatAmount) + Number(cartInfo.value!.discountAmount)}`,
  }
  return await CUStore.createPaypalResource(paypalResource)
}

const invalidateVoucher = () => {
  // revert to 0 if no coupon found
  discountAmount.value = 0
  discountPercentage.value = 0
  invalidVoucher.value = true
}

const getRemainingRuntime = (createdDate: string, runtime: number) => {
  const diff = $dayjs.utc().diff($dayjs.utc(createdDate), 'days')
  return runtime - diff
}

const saveCartInfo = () => {
  try {
    const cartInfo = {
      subTotal: toAmount(subTotal.value),
      total: toAmount(total.value),
      vatAmount: toAmount(vatAmount.value),
      discountAmount: toAmount(discountAmount.value),
      vouchercode: coupon.value,
      closeupenrolltype: CUEnrollType.value,
      totalBeforeDiscount: toAmount(totalBeforeDiscount.value),
    }
    CUStore.saveCartInfo(cartInfo)
  } catch (e) {
    console.log('e: ', e)
  }
}

const checkVoucher = async () => {
  try {
    const voucherDetails = await CUStore.verifyVoucher(coupon.value)
    invalidVoucher.value = false
    return voucherDetails
  } catch (e) {
    invalidVoucher.value = true
    // showWarning({
    //   title: 'Invalid Voucher',
    //   message: 'This voucher has expired.',
    // })
    console.error(e)
  }
}

const applyCoupon = async () => {
  invalidVoucher.value = false
  const voucherInfo = await checkVoucher()
  if (voucherInfo?.voucherCode === coupon.value) {
    const remainingRuntime = getRemainingRuntime(voucherInfo.createdAt.$date, voucherInfo.runTime)
    const usesLeft = voucherInfo.numberOfUses - voucherInfo.alreadyUsed

    // check number of uses & remaining time
    if (!usesLeft || !remainingRuntime) {
      invalidateVoucher()
    } else {
      if (voucherInfo.voucherPercentage) {
        discountPercentage.value = voucherInfo.voucherAmount
      } else {
        const discountAmount = voucherInfo.voucherAmount
        discountPercentage.value = (100 * discountAmount) / props.product.price
      }
      total.value = findTotal()
    }
    showSuccess({
      title: 'Voucher Accepted',
      message: `Yay! You just saved ${discountAmount.value}€`,
    })
  } else {
    invalidateVoucher()
  }
  total.value = findTotal()
}

const removeCoupon = () => {
  discountAmount.value = 0
  discountPercentage.value = 0
  invalidVoucher.value = false
  coupon.value = ''

  total.value = findTotal()
  showSuccess({
    title: 'Voucher Removed',
    message: `The voucher has been removed`,
  })
}
const nextStep = async () => {
  try {
    loading.value = true
    saveCartInfo()
    if (discountAmount.value === totalBeforeDiscount.value) {
      await createPaypalResource()
      navigateTo('/candidate/closeupPaymentSuccess')
    } else {
      emit('changeStep', 2)
    }
    loading.value = false
  } catch (e) {
    loading.value = false
    console.log('e: ', e)
  }
}
</script>
