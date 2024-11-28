<template>
  <BaseCard class="mb-6">
    <template #content>
      <div class="py-2 text-center text-4xl font-medium">Recruiting search</div>
    </template>
  </BaseCard>
  <div class="mb-6 grid grid-cols-1 grid-rows-2 gap-3 md:grid-cols-2 md:grid-rows-1">
    <RecruiterRSSubscriptionCard
      :bestPrice="false"
      :plan="Plan.MONTHLY"
      :headline="plans.monthly.headline"
      :description="plans.monthly.description"
      :description2="plans.monthly.description2"
      :description3="plans.monthly.description3"
      :active="activePlan === Plan.MONTHLY"
      @setActivePlan="setActivePlan"
    />
    <RecruiterRSSubscriptionCard
      :plan="Plan.ANNUAl"
      :bestPrice="true"
      :headline="plans.annual.headline"
      :description="plans.annual.description"
      :description2="plans.annual.description2"
      :description3="plans.annual.description3"
      :active="activePlan === Plan.ANNUAl"
      @setActivePlan="setActivePlan"
    />
  </div>
  <RecruitingSearchSubscription v-if="activePlan === Plan.MONTHLY" :plan="plans.monthly" />
  <RecruitingSearchSubscription v-if="activePlan === Plan.ANNUAl" :plan="plans.annual" />
</template>

<script setup lang="tsx">
import { Plan } from '~/ts/types/recruitingSearch.types'

const activePlan = ref<Plan>(Plan.MONTHLY)
const setActivePlan = (plan: Plan) => {
  activePlan.value = plan
}
const plans = computed(() => {
  return {
    monthly: {
      headline: 'Monthly Plan',
      description: 'Free 30-day trial',
      description2: 'then 89.00 € per month (+ tax)',
      description3: '89.00 € per month (+ tax)',
      price: 105.91,
      intervalType: 'Month',
    },
    annual: {
      headline: 'Annual Plan',
      description: 'Free 30-day trial',
      description2: 'then 890.00 € per year (+ tax)',
      description3: '890.00 € per year (+ tax)',
      price: 1059.1,
      intervalType: 'Year',
    },
  }
})
</script>
