<template>
  <BaseSection :title="$t('jobManagement.categories')" :border="false">
    <template #icons>
      <BaseButton severity="secondary" :label="$t('jobManagement.newCategory')" @click="openNewCategoryModal" />
    </template>
  </BaseSection>

  <BaseSection class="mt-4">
    <RecruiterJMCategory title="General Nurses12" />
    <BaseTable :tableData="tableData" :columns="columns">
      <template #options="{ data, index }">
        <div class="flex items-center gap-1.5">
          <i class="pi pi-arrow-up" style="font-size: 1rem" />
          <i class="pi pi-arrow-down" style="font-size: 1rem" />
          <i class="pi pi-pencil" style="font-size: 1rem" @click="handleClick(index)" />
          <i class="pi pi-users" style="font-size: 1rem" />
          <i class="pi pi-trash" style="font-size: 1rem" />
        </div>
      </template>
    </BaseTable>
  </BaseSection>

  <BaseDialog
    v-model:visible="isModalVisible"
    dismissableMask
    :header="$t('jobManagement.bookProduct')"
    pt:title="text-left"
    pt:content="flex items-center justify-center flex-col p-6"
  >
    <BaseSelect
      name="language"
      :label="$t('jobManagement.selectProduct')"
      required
      :options="products"
      :default-value="products[0]"
    />
    <template #footer>
      <div class="flex justify-end gap-2">
        <BaseButton :label="$t('global.general.cancel')" />
        <BaseButton severity="secondary" :label="$t('global.buttons.ok')" />
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
const columns = ref([
  { field: 'jobTitle', header: 'Job title', sortable: true },
  { field: 'productType', header: 'Product type', sortable: true },
  { field: 'status', header: 'Status', sortable: true },
  { field: 'applications', header: 'Applications', sortable: true },
  { field: 'options', header: 'Options', template: true },
])

const openNewCategoryModal = () => {
  isModalVisible.value = true
  console.log('openNewCategoryModal')
}

const isModalVisible = ref<boolean>(false)

const { t } = useI18n()

const products = computed(() => {
  const options = [
    {
      label: t('Jobcode'),
      value: 'code',
    },
    {
      label: t('JobAd'),
      value: 'ad',
    },
    {
      label: t('JobAd+'),
      value: 'ad+', // Note the capital S is required here for backwards compatibility. This key depends on BE.
    },
  ]
  return options
})

const handleClick = (data: any) => {
  console.log(data)
}

const tableData = ref([
  {
    jobTitle: '',
    productType: 'JobAd',
    status: 'Inactive',
    applications: 0,
  },
  {
    jobTitle: 'hp test',
    productType: 'JobAd',
    status: 'Active',
    applications: 2,
  },
  {
    jobTitle: '',
    productType: 'Jobcode Pro',
    status: 'Inactive',
    applications: 0,
  },
  {
    jobTitle: 'Testpopup',
    productType: 'Jobcode',
    status: 'Active',
    applications: 8,
  },
  {
    jobTitle: 'Testja1',
    productType: 'JobAd',
    status: 'Active',
    applications: 3,
  },
])
</script>
