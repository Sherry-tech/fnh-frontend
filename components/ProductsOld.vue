<template>
  <div v-if="!loading">
    <steps :currentStep="step" />
    <ProductOptions v-if="step === 'product'" />
    <OrderSummary v-if="step === 'purchase'" />
  </div>
  <div v-else class="spinner-fullpage">
    <v-spinner></v-spinner>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
export default {
  components: {
    steps: () => import('../../candidate/closeup-v3/closeup-shop/select-product/steps.vue'),
    ProductOptions: () => import('./productOptions.vue'),
    OrderSummary: () => import('./orderSummary.vue'),
  },
  beforeCreate() {
    this.$i18n.add('de', require('./lang/de.json'))
  },
  data() {
    return {
      loading: false,
    }
  },
  computed: {
    ...mapGetters('products', ['step']),
  },
  methods: {
    ...mapActions('products', ['getPlans', 'updateSubscription', 'getSubscriptionDetials']),
    ...mapActions('recruiterSettingsModule', ['recruiterInfo']),
  },
  mounted: async function () {
    try {
      this.loading = true
      await this.recruiterInfo()
      await this.getPlans()
      this.loading = false
      if (this.$route.query.approved && this.$route.query.subscription_id) {
        await this.updateSubscription({
          status: 'APPROVED',
          subscriptionId: this.$route.query.subscription_id,
        })
        this.showGenericSuccess({
          title: this.$t('Subscription successful'),
          text: this.$t('Thank you, for subscribing. We wish you lots of success.'),
        })
        await this.getSubscriptionDetials(this.$route.query.subscription_id)
        await this.recruiterInfo()
        this.$route.query = {}
      }
    } catch (e) {
      console.log('EEEE:', e)
    }
  },
}
</script>

<style lang="scss" scoped></style>
