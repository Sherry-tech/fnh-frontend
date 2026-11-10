<template>
  <div>
    <div class="mb-4 grid grid-cols-1 justify-center gap-6 md:grid-cols-2 lg:grid-cols-3">
      <RecruiterProductCard
        v-if="purchasedInfo"
        v-for="product in products"
        :key="product.heading"
        :heading="product.heading"
        :prices="product.plans"
        :features="product.features"
        :bgImg="product.bgImg"
        :userOptions="product.userOptions"
        :isPurchased="!!isPurchased[product.heading as 'JobAd +' | 'Jobcode Pro' | 'Recruiting Search']"
        @showContactForm="showContactForm"
        :highlighted="$route.query.product_purchase === product.param"
        @setMessage="setMessage"
        :purchasedInfo="purchasedInfo[product.heading as 'JobAd +' | 'Jobcode Pro' | 'Recruiting Search']"
      />
    </div>
    <BaseDialog
      v-model:visible="showContact"
      dismissableMask
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
    >
      <h2 class="mb-2 pl-4 text-2xl font-bold">{{ $t('recruiter.products.contactSales') }}</h2>
      <form @submit.prevent="sendContactMail" class="space-y-4 p-4">
        <BaseInput
          v-model="contactName"
          name="name"
          type="text"
          readonly
          :placeholder="$t('recruiter.products.namePlaceholder')"
        />
        <BaseInput
          v-model="contactEmail"
          name="email"
          type="email"
          readonly
          :placeholder="$t('recruiter.products.emailPlaceholder')"
        />
        <BaseInput
          v-model="contactPhone"
          name="telephone"
          type="text"
          :placeholder="$t('recruiter.products.phonePlaceholder')"
        />
        <BaseTextarea
          v-model="contactMessage"
          name="message"
          rows="5"
          :placeholder="$t('recruiter.products.messagePlaceholder')"
        />
        <div class="flex justify-end space-x-2">
          <BaseButton type="button" @click="showContact = false">{{ $t('global.general.cancel') }}</BaseButton>
          <BaseButton severity="secondary" type="submit">{{ $t('global.general.send') }}</BaseButton>
        </div>
      </form>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useRecruiterStore } from '@/stores/recruiterStore'
import { useProductStore } from '@/stores/productStore'
import RecruiterProductCard from './RecruiterProductCard.vue'
import BaseDialog from './base/Dialog.vue'
import BaseInput from './base/Input.vue'
import BaseButton from './base/Button.vue'
import BaseTextarea from './base/Textarea.vue'

const authStore = useAuthStore()
const recruiterStore = useRecruiterStore()
const productStore = useProductStore()
const { showSuccess } = useMetruToast()
const { t } = useI18n()

const { products } = storeToRefs(productStore)
const { recruiterInfo } = storeToRefs(recruiterStore)

const isPurchased = computed(() => {
  const info = recruiterInfo.value
  return {
    'JobAd +': info?.jaPlusEnabled,
    'Jobcode Pro': info?.jcProEnabled,
    'Recruiting Search': info?.rsEnabled,
  }
})

const purchasedInfo = computed(() => {
  const info = recruiterInfo.value!
  if (!info) return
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
})

const showContact = ref(false)
const contactName = ref('')
const contactEmail = ref('')
const contactPhone = ref('')
const contactMessage = ref('')

const setMessage = (message: string) => {
  contactMessage.value = message
}

const showContactForm = () => {
  console.log('herw')
  contactName.value = `${recruiterInfo.value!.firstName} ${recruiterInfo.value!.lastName}`
  contactEmail.value = recruiterInfo.value!.email
  contactPhone.value = ''
  showContact.value = true
}

import type { EmailPayload } from '@/ts/types/auth.types'

const sendContactMail = async () => {
  try {
    const payload: EmailPayload = {
      name: contactName.value,
      email: contactEmail.value,
      message: contactMessage.value,
    }
    if (contactPhone.value) {
      payload.message += `\nPhone: ${contactPhone.value}`
    }
    await authStore.sendMail(payload)
    showContact.value = false
    showSuccess({ message: t('recruiter.products.messageSent') })
  } catch (error) {
    console.error('Failed to send mail:', error)
  }
}
</script>
