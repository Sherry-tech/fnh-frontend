<template>
  <div class="rounded-lg bg-white p-6 shadow">
    <AdminCompanyHeader :users="users" :products="products" />

    <div v-if="loading" class="flex justify-center py-10">
      <BaseProgressSpinner />
    </div>
    <BaseTable
      v-else
      class="mt-4"
      :tableData="users"
      :columns="columns"
      :emptyMessage="$t('admin.noUsersFound')"
      paginator
      :rows="10"
      :recordLabel="$t('admin.users')"
    />
  </div>
</template>

<script setup lang="ts">
const { users, products, getUsersByCompanyId, getProductsByCompanyId } = useAdminCompany()
const { t } = useI18n()

const loading = ref(false)

const columns = computed(() => [
  { field: 'name', header: t('admin.name') },
  { field: 'email', header: t('admin.email') },
  { field: 'role', header: t('admin.role') },
  { field: 'id', header: t('admin.id') },
  { field: 'activated', header: t('admin.isActive') },
  { field: 'registrationDate', header: t('admin.registrationDate') },
])

onBeforeMount(async () => {
  loading.value = true
  try {
    await Promise.all([getUsersByCompanyId(), getProductsByCompanyId()])
  } finally {
    loading.value = false
  }
})
</script>
