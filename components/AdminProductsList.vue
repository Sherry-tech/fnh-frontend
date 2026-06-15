<template>
  <BaseTable
    :tableData="products"
    :columns="columns"
    :emptyMessage="$t('admin.noProductsFound')"
    paginator
    :rows="10"
    :recordLabel="$t('admin.products')"
  />
</template>

<script setup lang="ts">
import type { AdminProductRow } from '~/ts/types/admin.types'

defineProps<{
  products: AdminProductRow[]
}>()

const { t } = useI18n()

const columns = computed(() => [
  { field: 'sr', header: t('admin.nr') },
  { field: 'bookingId', header: t('admin.bookingId') },
  { field: 'bookingDate', header: t('admin.date') },
  { field: 'productType', header: t('admin.productType'), sortable: true },
  { field: 'runtime', header: t('admin.runtime') },
  { field: 'isActive', header: t('admin.status'), sortable: true },
])
</script>
