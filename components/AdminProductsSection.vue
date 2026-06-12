<template>
  <div v-auto-animate class="rounded-lg bg-white p-6 shadow">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
      <h4 class="text-xl font-semibold">{{ $t('admin.products') }}</h4>
      <div class="flex flex-wrap items-center gap-3">
        <BaseButton v-if="activeTab === 'vouchers'" severity="secondary" @click="showModalVoucher = true">
          {{ $t('admin.createVoucher') }}
        </BaseButton>
        <PrimeIconField>
          <PrimeInputIcon class="iconify prime-search" />
          <PrimeInputText
            v-model="queryFilter"
            :placeholder="activeTab === 'vouchers' ? $t('admin.voucherName') : $t('admin.bookingId')"
            class="shadow-none"
          />
        </PrimeIconField>
      </div>
    </div>

    <div class="mb-4 flex gap-2 border-b">
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.key"
        :to="tab.route"
        class="border-b-2 px-4 py-3 hover:text-secondary-500"
        :class="
          activeTab === tab.key
            ? 'border-secondary-500 font-semibold text-secondary-500'
            : 'border-transparent text-surface-600'
        "
      >
        {{ tab.label }} ({{ tab.count }})
      </NuxtLink>
    </div>

    <div v-if="loading" class="flex justify-center py-10">
      <BaseProgressSpinner />
    </div>
    <template v-else>
      <AdminProductsList v-if="activeTab === 'products'" :products="filteredProducts" />
      <AdminVouchersList v-else :vouchers="filteredVouchers" @get-vouchers="getAllVouchers" />
    </template>

    <BaseDialog v-model:visible="showModalVoucher" modal :header="$t('admin.createVoucher')" class="w-full max-w-2xl">
      <AdminBookVoucherModal @get-vouchers="getAllVouchers" @close-popup="showModalVoucher = false" />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { AdminProductRow, AdminVoucherRow } from '~/ts/types/admin.types'

defineProps<{
  activeTab: 'products' | 'vouchers'
}>()

const adminStore = useAdminStore()
const { t } = useI18n()

const loading = ref(false)
const queryFilter = ref('')
const showModalVoucher = ref(false)
const products = ref<AdminProductRow[]>([])
const vouchers = ref<AdminVoucherRow[]>([])

const tabs = computed(() => [
  { key: 'products', label: t('admin.products'), route: '/admin/products', count: products.value.length },
  { key: 'vouchers', label: t('admin.vouchers'), route: '/admin/products/vouchers', count: vouchers.value.length },
])

const filteredProducts = computed(() => {
  if (!queryFilter.value) return products.value
  const query = queryFilter.value.toLowerCase()
  return products.value.filter(p => String(p.bookingId).toLowerCase().includes(query))
})

const filteredVouchers = computed(() => {
  if (!queryFilter.value) return vouchers.value
  const query = queryFilter.value.toLowerCase()
  return vouchers.value.filter(v => v.name.toLowerCase().includes(query))
})

const getAllProducts = async () => {
  const response = await adminStore.getProducts()
  if (!response) return
  const res = response[0] || []
  products.value = res.map((r: any, index: number) => ({
    sr: index + 1,
    bookingId: r.bookingId,
    bookingDate: dayjs(r.bookingDate.$date).format('DD-MM-YYYY'),
    productType: r.mainProduct,
    runtime: r.runTime,
    isActive: r.isActive ? 'Active' : 'Inactive',
  }))
}

const getAllVouchers = async () => {
  const response = await adminStore.getVouchers()
  if (!response) return
  vouchers.value = response.map((r, index) => {
    const remaining = getRemainingRuntime(r.createdAt.$date as unknown as Date, r.runTime)
    return {
      sr: index + 1,
      name: r.voucherCode,
      amount: r.voucherAmount,
      uses: `${r.numberOfUses}; ${r.alreadyUsed || 0} ${t('admin.used')}`,
      runtime: `${r.runTime} ${t('admin.days')} - ${remaining > 0 ? `${remaining} ${t('admin.daysLeft')}` : t('admin.expired')}`,
    }
  })
}

onBeforeMount(async () => {
  loading.value = true
  try {
    await Promise.all([getAllProducts(), getAllVouchers()])
  } finally {
    loading.value = false
  }
})
</script>
