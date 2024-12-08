<template>
  <BaseCard class="mb-6">
    <template #content>
      <div class="flex justify-start">
        <h5 class="mr-2 text-xl font-semibold">Subscription:</h5>
        <h5 class="text-xl font-semibold text-secondary-500">
          {{ recruiterInfo!.rsIntervalType === 'Month' ? 'Monthly' : 'Annual' }} Plan
        </h5>
      </div>

      <div class="my-5" v-if="recruiterInfo!.rsSubscriptionStatus === 'CANCELLED'">
        {{
          $t(
            'You have cancelled your subscription. We’d like to thank you for using Recruiting Search to meet your recruiting goals. We hope we have helped you find productive new employees.',
          )
        }}
      </div>
      <div class="my-5" v-else>
        {{
          $t(
            'Thank you, for subscribing to Recruiting Search. We wish you lots of success in recruiting your new employees. Below we have summarized the most important details of your subscription.',
          )
        }}
      </div>
      <hr v-if="!trialEnded && recruiterInfo!.rsSubscriptionCount < 1" />
      <h5 class="text-xl" v-if="!trialEnded && recruiterInfo!.rsSubscriptionCount < 1">
        <b>{{ $t('30 days trial') }}: </b>{{ startDate }} - {{ trialEndDate }}
      </h5>
      <hr />
      <h5 class="my-5 text-xl">
        <b>{{ $t('Subscription starting date') }}: </b>{{ startDate }}
      </h5>
      <hr />
      <h5 class="my-5 text-xl">
        <b
          >{{
            $t(recruiterInfo!.rsSubscriptionStatus !== 'CANCELLED' ? `Your next payment` : `Subscription ending date`)
          }}: </b
        >{{ recruiterInfo!.rsSubscriptionStatus !== 'CANCELLED' ? nextBillingDate : subscriptionEndDate }}
      </h5>
      <hr />
      <div v-if="recruiterInfo!.rsSubscriptionStatus !== 'CANCELLED'">
        <h5 class="my-3">
          <b>{{ $t('Subtotal') }}: </b>{{ subtotal }} €
        </h5>
        <h5 class="my-3">
          <b>{{ $t('19% VAT') }}: </b>{{ vat }} €
        </h5>
        <h5 class="my-3">
          <b>{{ $t('Total') }}: </b>{{ recruiterInfo!.rsSubscriptionAmt.toFixed(2) }} €
        </h5>
        <hr class="mb-12" />
      </div>
      <div class="hint" v-if="recruiterInfo!.rsSubscriptionStatus === 'CANCELLED'">
        {{ $t('You have cancelled your subscription.') }}
      </div>
      <div class="mb-4 text-xs" v-else>
        {{
          $t(
            'You can cancel your subscription online at any time. If you do not cancel, the subscription will be renewed by default.',
          )
        }}
      </div>
      <a
        class="cursor-pointer text-secondary-500"
        @click="endSubscription"
        v-if="recruiterInfo!.rsSubscriptionStatus !== 'CANCELLED'"
        >{{ $t('End Subscription') }}</a
      >
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import dayjs from '#build/dayjs.imports.mjs'
const recruiterStore = useRecruiterStore()
const { recruiterInfo } = storeToRefs(recruiterStore)
const RSStore = useRSStrore()
const { confirm } = useConfirm()
const { showSuccess, showError } = useMetruToast()
const { subscriptionDetail } = storeToRefs(RSStore)

onMounted(async () => {
  await RSStore.fetchSubscriptionDetails({ subscriptionId: recruiterInfo.value?.rsSubscriptionId })
})
const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('de-DE', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  })
}

const endSubscription = async () => {
  try {
    const confirmResponse = await confirm({
      title: 'Cancel subscription',
      message: 'Are you sure you want to end your subscription?',
    })
    if (confirmResponse.rejected) return
    await RSStore.cancelSubscription({ subscriptionId: recruiterInfo.value?.rsSubscriptionId })
    await recruiterStore.getInfo()
    showSuccess({
      title: 'Subscription cancelled',
      message:
        "'You have cancelled your subscription. We’d like to thank you for using Recruiting Search to meet your recruiting goals.",
    })
  } catch (e) {
    console.log('e: ', e)
    showError({
      title: 'Something went wrong',
      message: 'Please try again later',
    })
  }
}

const startDate = computed(() => {
  if (subscriptionDetail.value?.start_time) return formatDate(subscriptionDetail.value?.start_time)
})

const trialEndDate = computed(() => {
  let monthAfterStart = dayjs(subscriptionDetail.value?.start_time).add(1, 'month').toDate()
  return formatDate(monthAfterStart)
})

const nextBillingDate = computed(() => {
  if (subscriptionDetail.value?.billing_info?.next_billing_time)
    return formatDate(subscriptionDetail.value?.billing_info.next_billing_time)
})

const subscriptionEndDate = computed(() => {
  if (recruiterInfo.value?.rsIntervalType === 'Month' || !trialEnded) {
    let monthAfterStart = dayjs(subscriptionDetail.value?.start_time).add(1, 'month').toDate()
    return formatDate(monthAfterStart)
  } else {
    let yearAfterStart = dayjs(subscriptionDetail.value?.start_time).add(1, 'year').toDate()
    return formatDate(yearAfterStart)
  }
})

const trialEnded = computed(() => {
  if (subscriptionDetail.value?.start_time) {
    let monthAfterStart = dayjs(subscriptionDetail.value?.start_time).add(1, 'month')
    return dayjs().isAfter(monthAfterStart)
  }
})

const currentPlan = computed(() => {
  if (subscriptionDetail.value?.start_time) {
    let numOfDays = dayjs(subscriptionDetail.value?.start_time).diff(
      dayjs(subscriptionDetail.value?.billing_info.next_billing_time),
      'days',
    )
    return numOfDays > 31 ? 'Annual' : 'Monthly'
  }
})

const vat = computed(() => {
  return (recruiterInfo.value?.rsSubscriptionAmt! - recruiterInfo.value?.rsSubscriptionAmt! / (1 + 19 / 100)).toFixed(2)
})

const subtotal = computed(() => {
  return (recruiterInfo.value?.rsSubscriptionAmt! - Number(vat.value)).toFixed(2)
})
</script>
