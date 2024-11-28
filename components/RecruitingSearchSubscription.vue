<template>
  <BaseCard class="mb-6">
    <template #content>
      <div>
        <div class="flex justify-between">
          <h5>{{ recruiterInfo!.rsSubscriptionCount < 1 ? $t('Fee after free trial') : $t('Subtotal') }}</h5>
          <h5>{{ toAmount(subTotal) }} €</h5>
        </div>
        <div class="flex justify-between">
          <h5>{{ $t('VAT. (19%)') }}</h5>
          <h5>{{ toAmount(vatAmount) }} €</h5>
        </div>
        <div class="flex justify-between">
          <h5>{{ recruiterInfo!.rsSubscriptionCount < 1 ? $t('Total fee after free trial') : $t('Total') }}</h5>
          <h5>{{ toAmount(total) }} €</h5>
        </div>
        <div class="flex justify-between">
          <h5>{{ $t('Discount') }}</h5>
          <h5>{{ toAmount(discountAmount) }} €</h5>
        </div>
        <div v-if="plan.intervalType === 'Year'" class="flex justify-end text-secondary-500">
          <p>* 178.00 € {{ $t('+ VAT saved by using an annual plan') }}</p>
        </div>
        <hr class="m-0 mb-1 mt-2 bg-primary-500" />
        <div class="flex justify-between">
          <h4>{{ $t('Total today') }}</h4>
          <h4 class="price">
            <b>{{ recruiterInfo!.rsSubscriptionCount < 1 ? '0.00' : toAmount(total) }} €</b>
          </h4>
        </div>
        <hr class="m-0 mb-4 mt-1 bg-primary-500" />
      </div>

      <div class="flex flex-wrap justify-end">
        <div class="mr-2 w-80">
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
          class="min-w-12"
          severity="secondary"
          @click="applyCoupon"
          label="Apply"
          :loading="applyingVoucher"
        />

        <BaseButton v-if="discountAmount > 0 && !invalidVoucher" severity="danger" @click="removeCoupon">
          Remove
        </BaseButton>
      </div>
      <p class="mt-3">
        {{
          $t(
            'Your free trial period ends after 30 days. If you wish to cancel the subscription, please do so before the end of the trial period, so that you do not incur any costs. You will receive an email reminder 7 days before the trial period expires.',
          )
        }}
      </p>
    </template>
  </BaseCard>
  <BaseCard class="mb-6">
    <template #content>
      <div>
        <div class="text-lg font-semibold">{{ $t('Check your order:') }}</div>
        <ul class="ml-4 mt-4">
          <li class="mb-3">{{ $t('Your free trial period starts today and ends in 30 days.') }}</li>
          <li class="mb-3">
            {{
              $t(
                `If you haven’t cancelled during this time we will charge ${toAmount(
                  price,
                )} € per ${plan.intervalType.toLowerCase()}.`,
              )
            }}
          </li>
          <li class="mb-3">
            {{
              $t(
                `Your membership will renew by default each ${plan.intervalType.toLowerCase()}, unless you cancel it. Please, cancel before the renewal date so that you will not be charged for the next ${plan.intervalType.toLowerCase()}.`,
              )
            }}
          </li>
        </ul>
        <p class="ml-4 text-gray-400">
          {{
            $t(
              'By placing an order, you agree to metru’s terms of use. We store and update(for example, after expiry) your payment method to ensure uninterrupted service.',
            )
          }}
        </p>

        <div class="mt-4 flex items-center justify-center">
          <BaseButton @click="startSubscription" severity="secondary">
            {{ $t('Activate Recruiting Search') }}
          </BaseButton>
        </div>
      </div>
    </template>
  </BaseCard>

  <BaseCard class="mb-6">
    <template #content>
      <div class="grid grid-rows-1 gap-4 sm:grid-cols-1 md:grid-cols-3">
        <div class="flex items-center justify-center rounded-lg border-2 border-gray-300 p-2">
          <img height="50px" src="/recruiter/recruitingSearch/paypal.svg" alt="logo" />
        </div>
        <div class="flex items-center justify-center rounded-lg border-2 border-gray-300 p-2">
          <img height="50px" src="/recruiter/recruitingSearch/sepa.svg" alt="logo" />
        </div>
        <div class="flex flex-col items-center justify-center rounded-lg border-2 border-gray-300 p-2">
          <img height="50px" src="/recruiter/recruitingSearch/master.svg" alt="logo" />
          <img height="50px" src="/recruiter/recruitingSearch/visa.svg" alt="logo" />
        </div>
      </div>
    </template>
  </BaseCard>
  <BaseCard class="mb-6">
    <<template #content>
      <div class="mb-3 text-lg font-semibold">Frequently asked questions:</div>
      <div class="grid grid-rows-1 gap-3 sm:grid-cols-1 md:grid-cols-3">
        <div>
          <div class="mb-3 font-bold">{{ $t('Will I be charged during the free trial period?') }}</div>
          <p class="mb-2">{{ $t('You will not incur any costs during the 30 days trial.') }}</p>
          <p>
            {{ $t('You can cancel at any time during the 30 days trial so that you do not incur any costs.') }}
          </p>
        </div>
        <div>
          <div class="mb-3 font-bold">{{ $t('How can I cancel my membership during the free trial period?') }}</div>
          <p class="mb-2">
            {{ $t('Please click on “Recruiting Search” and on the following page please click "Subscription".') }}
          </p>
          <p>
            {{ $t('On the following page click “End subscription” and your subscription will be terminated.') }}
          </p>
        </div>
        <div>
          <div class="mb-3 font-bold">{{ $t('What happens after the free trial period expires?') }}</div>
          <p class="mb-2">
            {{
              $t('If you have not cancelled during the free trial period, the duration of your subscription starts.')
            }}
          </p>
          <p>
            {{ $t('The same happens at the end of the paid duration of your subscription.') }}
          </p>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { GenericObject } from '~/ts/types/general.types'
import type { RSPlan } from '~/ts/types/recruitingSearch.types'

const props = defineProps<{
  plan: RSPlan
}>()
const vatAmount = ref<number>(0)
const coupon = ref<string>('')
const applyingVoucher = ref<boolean>(false)
const price = ref<number>(props.plan.price)
const discountPercentage = ref<number>(0)
const { showSuccess, showWarning } = useMetruToast()
const subTotal = ref<number>(0)
const discountAmount = ref<number>(0)
const total = ref<number>(0)
const invalidVoucher = ref<boolean>(false)
const RSStore = useRSStrore()
const { recruiterInfo } = storeToRefs(useRecruiterStore())

const VAT_PERCENTAGE = 19

onMounted(() => {
  total.value = findTotal()
})

const startSubscription = async () => {
  let paypalData = {
    firstName: recruiterInfo.value!.firstName,
    lastName: recruiterInfo.value!.lastName,
    subscriberEmail: recruiterInfo.value!.email,
    addressLine_1: '',
    addressLine_2: '',
    intervalType: props.plan.intervalType,
    returnUrl: `${window.location.origin}/recruiter/recruitingSearch/search?approved=true`,
    cancelUrl: `${window.location.origin}/recruiter/recruitingSearch/search?cancelled=true`,
    voucher: coupon,
  }

  let response = await RSStore.createSubscription(paypalData)
  window.location.href = response!.Approval
}

const checkVoucher = async (): Promise<GenericObject> => {
  try {
    const voucherDetails = await RSStore.verifyVoucher({ voucherNo: coupon.value })
    invalidVoucher.value = false
    if (!voucherDetails!.voucherNo) throw new Error('')
    return voucherDetails!
  } catch (e) {
    invalidVoucher.value = true
    showWarning({
      title: 'Invalid Voucher',
      message: 'This voucher has expired.',
    })
    throw e
  }
}

const applyCoupon = async () => {
  try {
    invalidVoucher.value = false
    applyingVoucher.value = true
    let response: GenericObject = await checkVoucher()
    if (response.voucherNo === coupon) {
      if (response.intervalType !== props.plan.intervalType) {
        showWarning({
          title: 'Voucher Not applicable',
          message: 'This voucher is not applicable for the selected plan',
        })
      } else {
        discountAmount.value = subTotal.value - (response.price - response.taxAmt)
        vatAmount.value = response.taxAmt
        discountPercentage.value = response.taxPercentage
        price.value = response.price
        total.value = findTotal()
        showSuccess({
          title: 'Voucher Accepted',
          message: `Yay! You just saved {discountAmount} €`,
        })
      }
    } else {
      invalidateVoucher()
    }
    applyingVoucher.value = false
    total.value = findTotal()
  } catch (e) {
    applyingVoucher.value = false
  }
}
const removeCoupon = () => {
  discountAmount.value = 0
  discountPercentage.value = 0
  invalidVoucher.value = false
  vatAmount.value = 0
  coupon.value = ''
  price.value = props.plan.price

  total.value = findTotal()
}

const invalidateVoucher = () => {
  // revert to 0 if no coupon found
  discountAmount.value = 0
  discountPercentage.value = 0
  invalidVoucher.value = true
}

const handleVoucherAdd = (val: string) => {
  console.log('val: ', val)
  coupon.value = val.toUpperCase()
}

const findTotal = () => {
  let sum = props.plan.price

  //sum should never be under zero.
  if (sum < 0) sum = 0

  // Now, we only calculate the vatAmount from the total amount
  if (!vatAmount.value) vatAmount.value = sum - sum / (1 + VAT_PERCENTAGE / 100)
  subTotal.value = sum - vatAmount.value

  return sum
}
</script>
