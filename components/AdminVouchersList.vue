<template>
  <BaseTable
    :tableData="vouchers"
    :columns="columns"
    :emptyMessage="$t('admin.noVouchersFound')"
    paginator
    :rows="10"
    :recordLabel="$t('admin.vouchers')"
  >
    <template #action="{ data }">
      <BaseButton size="small" severity="danger" @click="removeVoucher(data.name)">
        {{ $t('admin.delete') }}
      </BaseButton>
    </template>
  </BaseTable>
</template>

<script setup lang="ts">
import type { AdminVoucherRow } from '~/ts/types/admin.types'

defineProps<{
  vouchers: AdminVoucherRow[]
}>()

const emit = defineEmits<{
  getVouchers: []
}>()

const adminStore = useAdminStore()
const { showSuccess } = useMetruToast()
const { confirm } = useConfirm()
const { t } = useI18n()

const columns = computed(() => [
  { field: 'sr', header: t('admin.nr') },
  { field: 'name', header: t('admin.name'), sortable: true },
  { field: 'amount', header: t('admin.amount'), sortable: true },
  { field: 'uses', header: t('admin.uses') },
  { field: 'runtime', header: t('admin.runtime') },
  { field: 'action', header: t('admin.action'), template: true },
])

const removeVoucher = async (voucherCode: string) => {
  const response = await confirm({
    title: t('admin.deleteVoucher'),
    message: t('admin.deleteVoucherConfirm', { voucherCode }),
  })
  if (!response.accepted) return
  await adminStore.deleteVoucher(voucherCode)
  showSuccess({ message: t('admin.voucherDeleted') })
  emit('getVouchers')
}
</script>
