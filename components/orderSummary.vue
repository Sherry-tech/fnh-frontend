<template>
  <div class="closeup-payment-card card my-4">
    <div class="card-body">
      <div class="bg-con">
        <img :src="selectedPlan.img" />
      </div>
      <div class="summary">
        <div class="heading">{{ selectedPlan.name }}</div>
        <div class="heading order-summary">{{ $t('Order Summary') }}</div>
        <div class="flex space-between">
          <h2 class="card-title" v-html="selectedPlan.name"></h2>
          <h2 class="price">{{ totalPrice.toFixed(2) }} €</h2>
        </div>
        <div class="subs">{{ $t('Subscription') }}</div>
        <div class="flex space-between subtotal">
          <h5>{{ $t(`${selectedPlan.interval} net`) }}</h5>
          <h5>{{ netPrice.toFixed(2) }} €</h5>
        </div>
        <div class="flex space-between tax">
          <h5>{{ $t('Rebate') }}</h5>
          <h5>{{ discount.toFixed(2) }} €</h5>
        </div>
        <div class="flex space-between tax">
          <h5>{{ $t('Added tax') }}</h5>
          <h5>{{ tax.toFixed(2) }} €</h5>
        </div>
        <div class="flex space-between tax">
          <h5>{{ $t(`${selectedPlan.interval} fee`) }}</h5>
          <h5>{{ totalPrice.toFixed(2) }} €</h5>
        </div>
        <div class="mt-4">
          <template v-for="(value, key, indx) in product.featuresDes" :key="indx">
            <div>
              <strong>{{ key }}</strong
              >-{{ value }}
            </div>
          </template>
        </div>
      </div>
    </div>

    <div class="action">
      <div>
        <div class="flex">
          <button @click="handleBack" class="btn btn-secondary btn-medium">
            {{ $t('Back') }}
          </button>
        </div>
      </div>
      <div>
        <button
          class="btn btn-light-green btn-medium btn-inline form-control"
          @click="startSubscription"
        >
          {{ $t('BUY') }}
          <v-spinner spinner-type="v-spinner--btn-icon" color="#fff" v-if="$wait.is('loading')" />
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters, mapMutations } from 'vuex'
export default {
  name: 'orderSummary',

  computed: {
    ...mapGetters('products', ['selectedPlan']),
    ...mapGetters('recruiterSettingsModule', ['recrInfo']),
  },
  data() {
    return {
      totalPrice: 0,
      netPrice: 0,
      discount: 0,
      tax: 0,
      product: {},
    }
  },
  mounted() {
    this.calculate()
  },
  methods: {
    ...mapMutations('products', ['updateStep']),
    ...mapActions('products', ['createSubscription']),
    handleBack() {
      this.updateStep('product')
    },
    calculate: function () {
      // this.netPrice = this.product.prices[this.productInfo.recCount][this.productInfo.interval]/1.19
      this.netPrice = this.selectedPlan.price / 1.19
      this.tax = this.netPrice * 0.19
      console.log('TOTAL', this.netPrice + this.tax)
      this.totalPrice = this.netPrice - this.discount + this.tax
    },
    startSubscription: async function () {
      try {
        const data = {
          planId: this.selectedPlan.planId,
          firstName: this.recrInfo.firstName,
          lastName: this.recrInfo.lastName,
          subscriberEmail: this.recrInfo.email,
          addressLine_1: '',
          addressLine_2: '',
          returnUrl: `${window.location.origin}/products?approved=true`,
          cancelUrl: `${window.location.origin}/products?cancelled=true`,
        }
        console.log('DATA', data)
        this.$wait.start('loading')
        const res = await this.createSubscription(data)
        this.$wait.end('loading')
        window.location.href = res.Approval
        console.log('res: ', res)
      } catch (e) {
        console.log('ERROR', e)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.closeup-payment-card {
  width: 400px;
  min-height: 500px;
  margin: 0 auto;
  .card-title,
  .price {
    color: var(--color-green2);
    font-size: 20px;
  }

  .bg-con {
    margin: -6px -6px 0px -6px;
    margin-bottom: 16px;

    img {
      width: 100%;
    }
  }

  .summary {
    //   padding: 20px;
    margin: 20px 0px;
    //   border: 1px solid lightgray;
    //   border-radius: 6px;
  }

  .heading {
    text-align: center;
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--color-orange);
  }

  .order-summary {
    color: var(--color-green2);
  }

  .subs {
    color: #979797;
    border-bottom: 2px solid #49505b;
    margin-bottom: 2rem;
  }

  .subtotal,
  .tax {
    color: #49505b;
  }

  .billing-details {
    margin: 20px 30px;
    .form-control {
      box-shadow: none !important;
      border-radius: 4px;
      border: 1px solid #eff0f1 !important;
      margin-bottom: 10px;
    }

    .v-select {
      .dropdown-toggle {
        box-shadow: none !important;
        border-radius: 4px;
        border: 1px solid #eff0f1 !important;
        margin-bottom: 10px;
      }
    }
  }

  #ppplus {
    display: none;
  }

  .action {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: space-between;
    margin: 20px;
    .btn {
      min-width: 120px;
    }
  }
}

@media (max-width: $bp-sm-max) {
  .closeup-payment-card {
    width: unset;
    margin: 0px 5px;
    .card-title,
    .price {
      color: var(--color-green2);
      font-size: 16px;
    }
  }
}
</style>
