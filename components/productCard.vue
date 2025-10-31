<template>
  <div class="product-card" :class="{ 'active-border': highlighted }">
    <div class="bg-con">
      <img :src="$props.bgImg" />
    </div>
    <div class="heading">{{ $props.heading }}</div>
    <div v-if="isPurchased" class="text-center h6">
      {{ purchasedText }}
    </div>
    <div class="heading price" v-if="isPurchased">{{ purchasedInfo.subscriptionAmt }} €</div>
    <div v-else-if="recruiterCount !== 10" class="heading price">
      {{ price }} €
      <i class="monthly-div" v-if="priceTab === 'yearly'">{{ (price / 12).toFixed(2) }} €/month</i>
    </div>
    <div class="tabs" v-if="planIntervals.length > 1 && !isPurchased">
      <div
        v-if="planIntervals.includes('monthly')"
        class="tab"
        :class="{ active: priceTab === 'monthly' }"
        @click="
          () => {
            priceTab = 'monthly'
            calculatePrice()
          }
        "
      >
        {{ $t('Monthly') }}
      </div>
      <div
        v-if="planIntervals.includes('yearly')"
        class="tab"
        :class="{ active: priceTab === 'yearly' }"
        @click="
          () => {
            priceTab = 'yearly'
            calculatePrice()
          }
        "
      >
        {{ $t('Yearly') }}
      </div>
    </div>
    <el-select
      v-if="!isPurchased"
      style="width: 120px"
      v-model="recruiterCount"
      @change="handleChange"
    >
      <el-option
        v-for="option in recruiterOptions"
        :key="option.label"
        :label="option.label"
        :value="option.value"
      ></el-option>
    </el-select>
    <div class="bottom-con">
      <ul class="feature-list mb-4">
        <li v-for="feature in $props.features" :key="feature">
          <h4>{{ $t(feature) }}</h4>
        </li>
      </ul>

      <div class="action-con">
        <div v-if="!isPurchased">
          <button
            class="btn btn-light-green2 btn-buy"
            @click="
              () => {
                recruiterCount !== 10 ? handleBuy() : contact()
              }
            "
          >
            {{ recruiterCount !== 10 ? $t('BUY') : 'Contact sales' }}
          </button>
        </div>
        <div v-else class="mb-4">
          <div v-if="purchasedInfo.subscriptionStatus === 'CANCELLED'">
            <div class="mb-2" v-if="!loading">
              {{ $t('Subscription end date:') + ' ' + nextBillingDate }}
            </div>
            <div class="text-center fw-700">
              {{ $t('You have cancelled your subscription.') }}
            </div>
          </div>
          <div v-else>
            <div class="text-left fw-normal p-2 mb-2">
              {{
                $t(
                  'You can cancel your subscription online at any time. However, it will continue until the end of the subscription'
                )
              }}
              {{ purchasedInfo.intervalType === 'Month' ? $t('month') : $t('year') }}.
              <br />
              {{ $t('If you do not cancel, the subscription will be renewed by default.') }}
            </div>
            <div class="cancel-sub" @click="endSubscription">
              {{ $t('UNSUBSCRIBE') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import dayjs from 'dayjs'
import { mapActions, mapGetters, mapMutations } from 'vuex'
import { formatDate } from '../../../utils'
export default {
  async mounted() {
    console.log(
      'text',
      `Your ${
        this.purchasedInfo.intervalType === 'Month' ? 'monthly' : 'yearly'
      } subscription for ${this.purchasedInfo.maxRecruiter} users`
    )
    this.calculatePrice()
    if (this.isPurchased) {
      this.loading = true
      await this.getSubscriptionDetials(this.purchasedInfo.subscriptionId)
      this.loading = false
    }
  },
  data() {
    return {
      priceTab: 'monthly',
      price: 123,
      recruiterCount: '3',
      loading: false,
      recruiterOptions: [
        ...this.$props.userOptions,
        {
          value: 10,
          label: this.$t('>10 users'),
        },
      ],
    }
  },
  props: {
    bgImg: {
      required: true,
      type: String,
    },
    features: {
      required: true,
      type: Array,
    },
    highlighted: {
      required: true,
      type: Boolean,
    },
    userOptions: {
      required: true,
      type: Array,
    },
    isPurchased: {
      required: true,
      type: Boolean,
    },
    prices: {
      required: true,
      type: Object,
    },
    purchasedInfo: {
      required: true,
      type: Object,
    },
    heading: {
      required: true,
      type: String,
    },
  },
  computed: {
    ...mapGetters('recruiterSettingsModule', ['recrInfo']),
    ...mapGetters('products', ['subscriptionInfo']),
    purchasedText() {
      return this.$t(
        `Your ${
          this.purchasedInfo.intervalType === 'Month' ? 'monthly' : 'yearly'
        } subscription for ${this.purchasedInfo.maxRecruiter} users`
      )
    },
    planIntervals: function () {
      if (this.recruiterCount === 10) return []
      return Object.keys(this.$props.prices[this.recruiterCount])
    },
    subsEndDate() {
      const lastDate = dayjs(this.purchasedInfo.startDate).add(
        this.purchasedInfo.subscriptionCount,
        `${this.purchasedInfo.intervalType}`
      )
      return formatDate(lastDate, 'YYYY-MM-DD')
    },
    nextBillingDate() {
      const info = this.subscriptionInfo[this.purchasedInfo.subscriptionId]
      const status = this.purchasedInfo.subscriptionStatus
      const nextBillingDate = info?.billing_info?.next_billing_time
      const lastPayment = info?.billing_info?.last_payment

      if (status !== 'CANCELLED' && nextBillingDate) {
        return formatDate(info.billing_info.next_billing_time, 'YYYY-MM-DD')
      } else if (lastPayment && status === 'CANCELLED') {
        const lastDate = dayjs(this.purchasedInfo.startDate).add(
          1,
          `${this.purchasedInfo.intervalType}`
        )
        return formatDate(lastDate, 'YYYY-MM-DD')
      } else return undefined
    },
  },
  methods: {
    ...mapMutations('products', ['updatePlan', 'updateStep']),
    ...mapActions('products', ['cancelSubscription', 'getSubscriptionDetials']),
    ...mapActions('recruiterSettingsModule', ['recruiterInfo']),
    handleChange: function (value) {
      if (value !== 10) this.calculatePrice()
    },
    calculatePrice: function () {
      this.price = this.$props.prices[this.recruiterCount][this.priceTab].price
    },
    contact: function () {
      this.$emit(
        'setMessage',
        `I would like to buy ${this.$props.heading} for more than ${this.recruiterCount} users.`
      )
      this.$emit('showContactForm')
    },
    handleBuy: function () {
      if (this.recruiterCount !== 10) {
        this.updateStep('purchase')
        this.updatePlan({
          interval: this.priceTab,
          name: this.$props.heading,
          img: this.$props.bgImg,
          recCount: this.recruiterCount,
          planId: this.$props.prices[this.recruiterCount][this.priceTab].id,
          price: this.price,
        })
      }
    },
    endSubscription() {
      this.showQuestionDialog(
        'question',
        this.$t('Are you sure you want to end your subscription?'),
        `${
          this.nextBillingDate ? this.$t(`Subscription end date:`) + ' ' + this.nextBillingDate : ''
        }`,
        this.$t('Yes, I do'),
        this.$t('No, keep it'),
        true,
        async result => {
          if (!result.value) return
          try {
            await this.cancelSubscription({ subscriptionId: this.purchasedInfo.subscriptionId })
            this.showGenericSuccess({
              title: 'Subscription cancelled',
              text: 'You have cancelled your subscription. We’d like to thank you for using our product to meet your recruiting goals.',
            })
            await this.recruiterInfo()
          } catch (e) {
            console.error(e)
            this.showGenericError({
              title: 'Something went wrong',
              text: 'Please try again later.',
            })
          }
        }
      )
    },
  },
}
</script>

<style lang="scss" scoped>
.product-card {
  position: relative;
  padding: 6px;
  background-color: white;
  border-radius: 4px;
  align-items: center;
  justify-content: center;
  max-width: 310px;
  display: flex;
  flex-direction: column;
  .monthly-div {
    display: block;
    font-size: 1rem;
  }
  .bg-con {
    height: 150px;
    align-self: self-end;
    margin: -6px -6px 0px -6px;
    margin-bottom: 16px;
  }

  .cancel-sub {
    color: var(--color-green3);
    cursor: pointer;
    font-weight: bold;
  }

  .feature-list {
    padding: 0 10px;
    text-align: left;
    margin-top: 1rem;
    li {
      margin: 0;
      padding: 6px 0 6px 60px;
      list-style: none;
      background-image: url('/assets/img/jobvideo/step4-icon.svg');
      background-repeat: no-repeat;
      background-position: left center;
      background-size: 30px;
      h4 {
        font-size: 16px;
      }
    }
  }
  .action-con {
    text-align: center;
    button {
      margin-top: 16px;
      margin-bottom: 16px;
    }
  }

  .bottom-con {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: space-between;
  }

  .heading {
    text-align: center;
    font-size: 2rem;
    margin-bottom: 16px;
    font-weight: bold;
    color: var(--color-orange);
  }
  .price {
    color: var(--color-green3);
  }
  .btn-buy {
    background-color: var(--color-green3) !important;
    &:hover {
      background-color: var(--color-green3) !important;
    }
  }
  .tabs {
    width: 200px;
    border-radius: 35px;
    border: 2px solid var(--color-green3);
    padding: 8px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;

    .tab {
      padding: 3px 8px;
      border-radius: 35px;
      font-size: 1rem;
      font-weight: bold;
    }

    .active {
      background-color: var(--color-green3);
      color: white;
    }
  }
  .tab-content {
    display: flex;
    flex-direction: row;
    align-items: center;
    font-size: 1rem;
    font-weight: 600;
    justify-content: space-between;
    color: var(--color-green3);
    width: 200px;
    border-bottom: 2px solid var(--color-green3);
  }
}

.active-border {
  border: 4px solid var(--color-orange);
}
</style>
