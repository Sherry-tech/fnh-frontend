<template>
  <div v-auto-animate>
    <p class="mb-4 font-semibold">{{ $t('admin.bookMetruProduct') }}</p>
    <div class="grid grid-cols-1 gap-4 rounded-lg bg-surface-50 p-4 sm:grid-cols-3">
      <div>
        <p class="mb-2 font-semibold text-surface-700">
          {{ $t('admin.companyId') }}<span class="ml-1 text-primary-500">*</span>
        </p>
        <PrimeInputText :modelValue="companyId" disabled class="w-full shadow-none" />
      </div>
      <div>
        <p class="mb-2 font-semibold text-surface-700">{{ $t('admin.selectProductType') }}</p>
        <PrimeSelect
          v-model="selectedProductName"
          :options="Object.keys(products)"
          class="w-full shadow-none"
          @update:model-value="onProductChange"
        />
      </div>
      <div />

      <div v-if="!isDossier">
        <p class="mb-2 font-semibold text-surface-700">{{ $t('admin.quantity') }}</p>
        <PrimeInputNumber
          v-model="selectedProduct.quantity"
          :min="1"
          :max="50"
          class="w-full"
          inputClass="shadow-none"
        />
      </div>
      <div v-if="!isDossier">
        <p class="mb-2 font-semibold text-surface-700">{{ $t('admin.selectApplicantsAmount') }}</p>
        <PrimeSelect
          v-model="selectedProduct.applicantLimit"
          :options="applicantsArray"
          optionLabel="name"
          optionValue="value"
          class="w-full shadow-none"
        />
      </div>
      <div>
        <p class="mb-2 font-semibold text-surface-700">{{ $t('admin.runtime') }}</p>
        <PrimeInputNumber v-model="selectedProduct.runTime" :min="1" class="w-full" inputClass="shadow-none" />
      </div>

      <div class="sm:col-span-3">
        <p class="mb-2">{{ $t('admin.productIncludes') }}</p>
        <ul class="list-inside list-disc text-sm text-surface-600">
          <li v-if="features.jobcode">{{ $t('admin.includeJobcode') }}</li>
          <li v-if="features.jobAd">{{ $t('admin.includeJobAd') }}</li>
          <li v-if="features.jobVideo">{{ $t('admin.includeJobVideo') }}</li>
          <li v-if="features.precire">{{ $t('admin.includePrecire') }}</li>
          <li v-if="features.cd">{{ $t('admin.includeDossier') }}</li>
        </ul>
      </div>
    </div>

    <div class="mt-4 flex justify-end gap-3">
      <BaseButton outlined @click="$emit('closePopup')">{{ $t('admin.cancel') }}</BaseButton>
      <BaseButton :loading="saving" :disabled="!isValid" @click="createProduct">{{ $t('admin.book') }}</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdminBookProductPayload } from '~/ts/types/admin.types'

/**
 * Jobcode = Jobcode
 * Jobcode Pro = Jobcode + Precire
 * JobAd = JobAd + Job Video
 * JobAd + = JobAd + Job Video + Jobcode
 * JobAd Pro + = JobAd + Job Video + Jobcode + Precire
 */

const emit = defineEmits<{
  closePopup: []
}>()

const adminStore = useAdminStore()
const route = useRoute()
const { showSuccess } = useMetruToast()
const { t } = useI18n()

const companyId = computed(() => String(route.params.companyId))
const saving = ref(false)

const applicantsArray = [
  { name: t('admin.applicantsCount', { count: 50 }), value: 50 },
  { name: t('admin.applicantsCount', { count: 100 }), value: 100 },
  { name: t('admin.applicantsCount', { count: 500 }), value: 500 },
  { name: t('admin.applicantsCount', { count: 1000 }), value: 1000 },
]

const productFeatures: Record<string, Record<string, boolean>> = {
  Jobcode: { jobcode: true },
  'Jobcode Pro': { jobcode: true, precire: true },
  JobAd: { jobAd: true, jobVideo: true },
  'JobAd +': { jobAd: true, jobVideo: true, jobcode: true },
  'JobAd Pro +': { jobAd: true, jobVideo: true, jobcode: true, precire: true },
  'Candidate Dossier': { cd: true },
}

const products: Record<string, AdminBookProductPayload> = {
  Jobcode: {
    productName: 'Jobcode',
    runTime: 30,
    applicantLimit: 50,
    companyId: '',
    productType: 'Jobcode',
    quantity: 1,
    isPrecire: false,
    jobReelTag: false,
    isConnectedProduct: false,
  },
  'Jobcode Pro': {
    productName: 'Jobcode Pro',
    runTime: 30,
    applicantLimit: 50,
    companyId: '',
    productType: 'Jobcode',
    quantity: 1,
    isPrecire: true,
    jobReelTag: false,
    isConnectedProduct: false,
  },
  JobAd: {
    productName: 'JobAd',
    runTime: 30,
    applicantLimit: 50,
    companyId: '',
    productType: 'Job Advertisement',
    quantity: 1,
    isPrecire: false,
    jobReelTag: true,
    isConnectedProduct: false,
  },
  'JobAd +': {
    productName: 'JobAd +',
    runTime: 30,
    applicantLimit: 50,
    companyId: '',
    productType: 'Job Advertisement',
    quantity: 1,
    isPrecire: false,
    jobReelTag: true,
    isConnectedProduct: true,
  },
  'JobAd Pro +': {
    productName: 'JobAd Pro +',
    runTime: 30,
    applicantLimit: 50,
    companyId: '',
    productType: 'Job Advertisement',
    quantity: 1,
    isPrecire: true,
    jobReelTag: true,
    isConnectedProduct: true,
  },
  'Candidate Dossier': {
    productName: 'Candidate Dossier',
    companyId: '',
    runTime: 365,
    isPrecire: false,
    jobReelTag: false,
    isConnectedProduct: false,
  },
}

const selectedProductName = ref('Jobcode')
const selectedProduct = reactive<AdminBookProductPayload>({ ...products.Jobcode })

const isDossier = computed(() => selectedProduct.productName === 'Candidate Dossier')
const features = computed(() => productFeatures[selectedProduct.productName] || {})

const isValid = computed(() => {
  if (!selectedProduct.runTime || selectedProduct.runTime < 1) return false
  if (!isDossier.value && (!selectedProduct.quantity || !selectedProduct.applicantLimit)) return false
  return true
})

const onProductChange = (name: string) => {
  Object.assign(selectedProduct, products[name])
}

const createProduct = async () => {
  saving.value = true
  try {
    const payload = { ...selectedProduct, companyId: companyId.value }
    if (isDossier.value) {
      payload.dossierValidityDays = payload.runTime
      const response = await adminStore.bookCandidateDossier(payload)
      if (response === 'Updated dossier') {
        showSuccess({ message: t('admin.dossierBooked') })
        emit('closePopup')
      }
    } else {
      const response = await adminStore.createProduct(payload)
      if (response && typeof response[0]?.bookingId !== 'undefined') {
        showSuccess({ message: t('admin.productBooked', { product: payload.productName }) })
        emit('closePopup')
      }
    }
  } finally {
    saving.value = false
  }
}
</script>
