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
          <div>{{ $t('CU.subtotal') }}</div>
          <div>{{ cartInfo?.subTotal }} €</div>
        </div>
        <div class="mb-3 flex justify-between text-[#49505b]">
          <div>{{ $t('CU.discount') }}</div>
          <div>{{ cartInfo?.discountAmount }} €</div>
        </div>
        <div class="mb-3 flex justify-between text-[#49505b]">
          <div>{{ $t('CU.tax') }}</div>
          <div>{{ cartInfo?.vatAmount }} €</div>
        </div>
      </div>

      <hr />
      <div class="mx-5 mt-4 grid grid-cols-2 gap-2">
        <div class="col-span-1">
          <BaseInput
            placeholder="Enter your firstname"
            type="text"
            label="First Name"
            :required="true"
            name="firstName"
          />
        </div>

        <div class="col-span-1">
          <BaseInput placeholder="Enter your lastname" type="text" label="Last Name" :required="true" name="lastName" />
        </div>

        <div class="col-span-2">
          <BaseInput placeholder="Enter email" type="email" label="E-mail" :required="true" name="email" />
        </div>

        <div class="col-span-2">
          <BaseSelect
            :options="countriesList"
            name="country"
            label="Country"
            optionValue="value"
            placeholder="Select your country"
            :required="true"
          />
        </div>

        <div class="col-span-2">
          <BaseInput placeholder="Enter your address." type="text" label="Address" :required="true" name="address" />
        </div>

        <div class="col-span-1">
          <BaseInput placeholder="Enter your city" type="text" label="City" :required="true" name="city" />
        </div>

        <div class="col-span-1">
          <BaseInput placeholder="Enter your zipcode" type="text" label="Zipcode" :required="true" name="zip" />
        </div>
      </div>

      <div class="m-5 flex flex-row flex-nowrap justify-between">
        <BaseButton @click="emit('changeStep', 2)">{{ $t('global.general.back') }}</BaseButton>
        <BaseButton severity="secondary" @click="buy" :label="$t('CU.buyNow')" />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import useCountriesListWithCode from '~/composables/useCountriesListWithCode'
import type { CloseupProduct, PaypalResource } from '~/ts/types/closeup.types'

const CUStore = useCloseupStore()
const candidateStore = useCandidateStore()
const { cartInfo, paypalResource } = storeToRefs(CUStore)
const emit = defineEmits(['changeStep'])
const { countriesList } = useCountriesListWithCode()
const auth = useAuthStore()
const paymentId = ref<string | undefined>()
const approvalUrl = ref<string>('')
const firstName = ref<string>(candidateStore.candidateInfo?.firstName || '')
const lastName = ref<string>(candidateStore.candidateInfo?.lastName || '')

const totalPrice = computed(() => {
  return (+cartInfo.value?.subTotal! + +cartInfo.value?.vatAmount!).toFixed(2)
})

onMounted(() => {
  console.log('mounted payment')
  paymentId.value = paypalResource.value?.id

  loadApprovalUrl(paypalResource.value!)
})

const { handleSubmit, values } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      email: yup.string().max(50).email().default(auth.userEmail).required().lowercase(),
      firstName: yup.string().default(firstName.value).required(),
      lastName: yup.string().default(lastName.value).required(),
      address: yup.string().required(),
      city: yup.string().required(),
      country: yup.string().required(),
      zip: yup.string().required(),
    }),
  ),
})

const loadApprovalUrl = (paypalResource: PaypalResource) => {
  if (!paypalResource) {
    navigateTo('/candidate/closeupShop/closeupBasic')
  }

  approvalUrl.value = paypalResource.links.filter(p => {
    return p.rel === 'approval_url'
  })[0].href
}

const checkout = () => {
  if (approvalUrl.value) window.location.replace(approvalUrl.value)
}

const saveBillingInfo = () => {
  CUStore.saveBillingInfo(values as any)
}

const updatePayPalBillingInfo = async () => {
  const PayPalBillingInfo = {
    email: values.email,
    paymentid: paymentId.value,
    firstname: values.firstName,
    lastname: values.lastName,
    address: values.address,
    city: values.city,
    country: values.country,
    zipcode: values.zip,
  }

  // Update billing info
  await CUStore.updatePaypalPayment(PayPalBillingInfo)
}

const buy = handleSubmit(async () => {
  try {
    saveBillingInfo()
    await updatePayPalBillingInfo()
    checkout()
  } catch (e) {
    console.log('e: ', e)
  }
})
const props = defineProps<{
  product: CloseupProduct
}>()
</script>
