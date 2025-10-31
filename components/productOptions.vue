<template>
  <div>
    <div class="grid-container">
      <ProductCard
        v-for="(product, key) in products"
        :key="key"
        :heading="product.heading"
        :prices="product.plans"
        :features="product.features"
        :bgImg="product.bgImg"
        :userOptions="product.userOptions"
        :isPurchased="isPurchased[product.heading]"
        @showContactForm="showContactForm"
        :highlighted="$route.query.product_purchase === product.param"
        @setMessage="setMessage"
        :purchasedInfo="purchasedInfo[product.heading]"
      />
    </div>
    <ContactForm
      v-if="showContact"
      :senderDetails="{ name: `${recrInfo.firstName} ${recrInfo.lastName}`, email: recrInfo.email }"
      @closePopup="hideContactForm"
      nameReadonly
      emailReadonly
      :message="message"
      heading="contact sales"
    />
  </div>
</template>
<script>
import { mapGetters } from 'vuex'

export default {
  components: {
    ProductCard: () => import('./productCard.vue'),
    ContactForm: () => import('../../shared/contact-form/contact-form.component.vue'),
  },
  computed: {
    ...mapGetters('products', ['products']),
    ...mapGetters('recruiterSettingsModule', ['recrInfo']),
    ...mapGetters('adminPanelModule', ['companyInfo']),
    isPurchased() {
      const info = this.recrInfo
      return {
        'JobAd +': info.jaPlusEnabled,
        'Jobcode Pro': info.jcProEnabled,
        'Recruiting Search': info.rsEnabled,
      }
    },
    purchasedInfo() {
      const info = this.recrInfo
      return {
        'JobAd +': {
          intervalType: info.jaPlusIntervalType,
          startDate: info.jaPlusStartDate,
          maxRecruiter: info.jaPlusMaxRecruiter,
          subscriptionAmt: info.jaPlusSubscriptionAmt,
          subscriptionCount: info.jaPlusSubscriptionCount,
          subscriptionId: info.jaPlusSubscriptionId,
          subscriptionPeriod: info.jaPlusSubscriptionPeriod,
          subscriptionStatus: info.jaPlusSubscriptionStatus,
          taxAmt: info.jaPlusTaxAmt,
          taxPercentage: info.jaPlusTaxPercentage,
        },
        'Jobcode Pro': {
          intervalType: info.jcProIntervalType,
          startDate: info.jcProStartDate,
          maxRecruiter: info.jcProMaxRecruiter,
          subscriptionAmt: info.jcProSubscriptionAmt,
          subscriptionCount: info.jcProSubscriptionCount,
          subscriptionId: info.jcProSubscriptionId,
          subscriptionPeriod: info.jcProSubscriptionPeriod,
          subscriptionStatus: info.jcProSubscriptionStatus,
          taxAmt: info.jcProTaxAmt,
          taxPercentage: info.jcProTaxPercentage,
        },
        'Recruiting Search': {
          intervalType: info.rsIntervalType,
          startDate: info.rsStartDate,
          maxRecruiter: info.rsMaxRecruiter,
          subscriptionAmt: info.rsSubscriptionAmt,
          subscriptionCount: info.rsSubscriptionCount,
          subscriptionId: info.rsSubscriptionId,
          subscriptionPeriod: info.rsSubscriptionPeriod,
          subscriptionStatus: info.rsSubscriptionStatus,
          taxAmt: info.rsTaxAmt,
          taxPercentage: info.rsTaxPercentage,
        },
      }
    },
  },
  data() {
    return {
      message: '',
      showContact: false,
    }
  },
  mounted() {
    console.log('QUERY', this.$route.query.product_purchase)
  },
  methods: {
    showContactForm() {
      console.log('HHHH')
      this.showContact = true
    },
    hideContactForm() {
      this.showContact = false
    },
    setMessage(message) {
      this.message = message
    },
  },
}
</script>

<style lang="scss" scoped>
.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 310px);
  justify-content: center;
  gap: 1.5rem;
  margin-bottom: 1rem;
}

.grid-container:has(.product-card:nth-child(1):nth-last-child(1)) {
  display: flex;
  justify-content: center;
}

@media (max-width: $bp-md-max) {
  .grid-container {
    grid-template-columns: repeat(2, 310px);
  }
}

@media (max-width: $bp-sm-min) {
  .grid-container {
    grid-template-columns: 310px;
  }
}
</style>
