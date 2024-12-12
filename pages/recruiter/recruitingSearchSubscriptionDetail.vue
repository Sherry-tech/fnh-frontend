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
const { t } = useI18n()
const setActivePlan = (plan: Plan) => {
  activePlan.value = plan
}
const plans = computed(() => {
  return {
    monthly: {
      headline: t('recruitingSearch.monthlySubscriptionHeadline'),
      description: t('recruitingSearch.monthlySubscriptionDescription'),
      description2: t('recruitingSearch.monthlySubscriptionDescription2'),
      description3: t('recruitingSearch.monthlySubscriptionDescription3'),
      price: 105.91,
      intervalType: t('recruitingSearch.monthlySubscriptionIntervalType'),
    },
    annual: {
      headline: t('recruitingSearch.monthlySubscriptionHeadline'),
      description: t('recruitingSearch.monthlySubscriptionDescription'),
      description2: t('recruitingSearch.monthlySubscriptionDescription2'),
      description3: t('recruitingSearch.monthlySubscriptionDescription3'),
      price: 1059.1,
      intervalType: t('recruitingSearch.monthlySubscriptionIntervalType'),
    },
  }
})
</script>
