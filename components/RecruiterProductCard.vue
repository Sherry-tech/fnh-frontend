<template>
  <div
    class="flex max-w-[320px] flex-col overflow-hidden rounded-lg bg-white shadow-md"
    :class="{ 'border-4 border-amber-400': highlighted }"
  >
    <!-- Top Decorative Section -->
    <div class="relative h-[170px] overflow-hidden">
      <!-- Background Image if provided -->
      <img v-if="bgImg" :src="bgImg" class="absolute inset-0 h-full w-full object-cover" />
    </div>

    <!-- Product Title -->
    <div class="mb-4 mt-4 px-4 text-center text-3xl font-bold text-primary">
      {{ productDisplayName(heading, t) }}
    </div>

    <!-- Price Section -->
    <div v-if="isPurchased" class="mb-4 text-center">
      <div class="mb-2 text-sm text-gray-600">{{ purchasedText }}</div>
      <div class="text-3xl font-bold text-secondary-500">{{ purchasedInfo.subscriptionAmt }} €</div>
    </div>
    <div v-else-if="recruiterCount !== 10" class="mb-4 text-center">
      <div class="text-3xl font-bold text-secondary-500">{{ price }} €</div>
      <div v-if="priceTab === 'yearly'" class="mt-1 text-base text-gray-600">
        {{ $t('recruiter.products.pricePerMonth', { price: (price / 12).toFixed(2) }) }}
      </div>
    </div>

    <!-- Monthly/Yearly Toggle -->
    <div v-if="planIntervals.length > 1 && !isPurchased" class="mb-4 flex justify-center">
      <div class="flex w-[200px] gap-1 rounded-full border-2 border-secondary-500 p-1">
        <div
          v-if="planIntervals.includes('monthly')"
          class="flex-1 cursor-pointer rounded-full px-4 py-2 text-center font-bold transition-all"
          :class="priceTab === 'monthly' ? 'bg-secondary-500 text-white' : 'text-secondary'"
          @click="handleTabChange('monthly')"
        >
          {{ $t('recruiter.products.monthly') }}
        </div>
        <div
          v-if="planIntervals.includes('yearly')"
          class="flex-1 cursor-pointer rounded-full px-4 py-2 text-center font-bold transition-all"
          :class="priceTab === 'yearly' ? 'bg-secondary-500 text-white' : 'text-secondary'"
          @click="handleTabChange('yearly')"
        >
          {{ $t('recruiter.products.yearly') }}
        </div>
      </div>
    </div>

    <!-- Users Dropdown -->
    <div v-if="!isPurchased" class="mb-4 flex justify-center px-4">
      <BaseSelect
        name="recruiterCount"
        :options="recruiterOptions"
        v-model="recruiterCount"
        option-label="label"
        option-value="value"
        :defaultValue="recruiterCount"
        :placeholder="$t('recruiter.products.selectUsers')"
        class="!w-[150px]"
      />
    </div>

    <!-- Features List -->
    <div class="mb-6 flex-1 px-4">
      <ul class="space-y-3">
        <li v-for="feature in features" :key="feature" class="flex items-start gap-3">
          <div class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-secondary-500">
            <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <span class="text-[16px] text-gray-700">{{ $t(feature) }}</span>
        </li>
      </ul>
    </div>

    <!-- Action Button -->
    <div class="px-4 pb-6 text-center">
      <BaseButton
        severity="secondary"
        size="small"
        v-if="!isPurchased"
        @click="recruiterCount !== 10 ? handleBuy() : contact()"
      >
        {{ recruiterCount !== 10 ? $t('recruiter.products.buy') : $t('recruiter.products.contactSales') }}
      </BaseButton>
      <div v-else class="space-y-4">
        <div v-if="purchasedInfo.subscriptionStatus === 'CANCELLED'" class="text-center">
          <div v-if="!loading" class="mb-2 text-sm text-gray-600">
            {{ $t('recruiter.products.subscriptionEndDate') + ' ' + nextBillingDate }}
          </div>
          <div class="font-bold text-gray-800">
            {{ $t('recruiter.products.subscriptionCancelled') }}
          </div>
        </div>
        <div v-else class="text-center">
          <div class="mb-3 text-center text-sm text-gray-700">
            {{
              purchasedInfo.intervalType === 'Month'
                ? $t('recruiter.products.cancelAnytimeMonth')
                : $t('recruiter.products.cancelAnytimeYear')
            }}
            <br />
            {{ $t('recruiter.products.autoRenewal') }}
          </div>
          <BaseButton size="small" severity="secondary" @click="endSubscription">
            {{ $t('recruiter.products.unsubscribe') }}
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

const props = defineProps<{
  bgImg: string
  features: string[]
  highlighted: boolean
  userOptions: { value: number; label: string }[]
  isPurchased: boolean
  prices: Record<string, Record<string, { price: number; id: string }>>
  purchasedInfo: {
    subscriptionAmt: number
    subscriptionId: string
    subscriptionStatus: string
    intervalType: string
    subscriptionPeriod: string
    maxRecruiter: number
    startDate: string
    subscriptionCount: number
    taxAmt: number
    taxPercentage: number
  }
  heading: string
}>()

const emit = defineEmits<{
  (e: 'setMessage', message: string): void
  (e: 'showContactForm'): void
}>()

const { showSuccess } = useMetruToast()
const { getInfo } = useRecruiterStore()
const { updateStep, updateSelectedPlan, getSubscriptionDetails, cancelSubscription } = useProductStore()
const { subscriptionInfo } = storeToRefs(useProductStore())
const { t } = useI18n()
const { confirm } = useConfirm()

// Data
const priceTab = ref('monthly')
const price = ref(123)
const recruiterCount = ref<number>(3)
const loading = ref(false)

onMounted(async () => {
  calculatePrice()
  if (props.isPurchased) {
    loading.value = true
    await getSubscriptionDetails(props.purchasedInfo.subscriptionId)
    loading.value = false
  }
})

watch(recruiterCount, newVal => {
  console.log('recruiterCount: ', newVal)
  if (recruiterCount.value !== 10) calculatePrice()
})

// Computed
// `userOptions` labels come from utils/mapProducts.ts in English; only the counts are reused here.
const recruiterOptions = computed(() => [
  ...props.userOptions.map(option => ({ ...option, label: t('recruiter.products.userCount', option.value) })),
  {
    value: 10,
    label: t('recruiter.products.moreThanTenUsers'),
  },
])

const purchasedText = computed(() =>
  t(
    props.purchasedInfo.intervalType === 'Month'
      ? 'recruiter.products.monthlySubscriptionFor'
      : 'recruiter.products.yearlySubscriptionFor',
    props.purchasedInfo.maxRecruiter,
  ),
)

const planIntervals = computed(() => {
  if (recruiterCount.value === 10) return []
  return Object.keys(props.prices[recruiterCount.value] || {})
})

const subsEndDate = computed(() => {
  const lastDate = dayjs(props.purchasedInfo.startDate).add(
    props.purchasedInfo.subscriptionCount,
    `${props.purchasedInfo.intervalType}` as any,
  )
  return formatDateToIsoString(lastDate.toDate())
})

const nextBillingDate = computed(() => {
  const info = subscriptionInfo.value[props.purchasedInfo.subscriptionId]

  const status = props.purchasedInfo.subscriptionStatus
  const _nextBillingDate = info?.billing_info?.next_billing_time
  const cycles = info?.billing_info?.cycle_executions[0].cycles_completed

  if (status !== 'CANCELLED' && _nextBillingDate) {
    return formatDateToIsoString(_nextBillingDate)
  } else if (status === 'CANCELLED') {
    const lastDate = dayjs(props.purchasedInfo.startDate).add(cycles, `${props.purchasedInfo.intervalType}` as any)

    return formatDateToIsoString(lastDate.toDate())
  } else return undefined
})

// Methods
const handleTabChange = (tab: 'monthly' | 'yearly') => {
  priceTab.value = tab
  calculatePrice()
}

const handleChange = (value: number) => {
  if (value !== 10) calculatePrice()
}

const calculatePrice = () => {
  price.value = props.prices[recruiterCount.value]?.[priceTab.value]?.price || 0
}

const contact = () => {
  emit(
    'setMessage',
    t('recruiter.products.contactSalesMessage', {
      product: productDisplayName(props.heading, t),
      count: recruiterCount.value,
    }),
  )
  emit('showContactForm')
}

const handleBuy = () => {
  console.log('updateStep: ')
  if (recruiterCount.value !== 10) {
    updateStep('purchase')
    updateSelectedPlan({
      interval: priceTab.value,
      name: props.heading,
      img: props.bgImg,
      recCount: recruiterCount.value,
      planId: props.prices[recruiterCount.value][priceTab.value].id,
      price: price.value,
    })
  }
}

const endSubscription = async () => {
  const response = await confirm({
    title: t('recruiter.products.endSubscriptionConfirm'),
    message: `${nextBillingDate.value ? t('recruiter.products.subscriptionEndDate') + ' ' + nextBillingDate.value : ''}`,
  })

  if (response.rejected) return
  else {
    await cancelSubscription(props.purchasedInfo.subscriptionId)
    showSuccess({
      title: t('recruiter.products.subscriptionCanceledTitle'),
      message: t('recruiter.products.subscriptionCanceledMessage'),
    })
    await getInfo()
  }
}
</script>
