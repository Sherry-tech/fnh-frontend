<template>
  <BaseSection :title="$t('jobManagement.title')" :border="false">
    <template #icons>
      <div class="flex items-center gap-2">
        <i class="pi pi-envelope" />
        <span>{{ $t('global.general.contactUs') }}</span>
      </div>
    </template>
  </BaseSection>

  <BaseSection class="mt-4">
    <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.inactiveProducts') }}</div>
    <BaseTable :tableData="inactiveProducts" :columns="inactiveColumns" />
  </BaseSection>

  <BaseSection class="mt-4">
    <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.activeProducts') }}</div>
    <BaseTable :tableData="activeProducts" :columns="activeColumns" />
  </BaseSection>

  <BaseSection class="mt-4">
    <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.expiredProducts') }}</div>
    <BaseTable :tableData="expiredProducts" :columns="expiredColumns" />
  </BaseSection>
</template>

<script setup lang="ts">
const inactiveColumns = ref([
  { field: 'productType', header: 'Product type', sortable: true },
  { field: 'purchaseDate', header: 'Purchase Date', sortable: true },
  { field: 'runtime', header: 'Runtime', sortable: true },
  { field: 'options', header: 'Options', template: true },
])

const activeColumns = ref([
  { field: 'productType', header: 'Product type', sortable: true },
  { field: 'jobTitle', header: 'Job title', sortable: true },
  { field: 'runtime', header: 'Runtime', sortable: true },
  { field: 'views', header: 'Views', sortable: true },
  { field: 'applications', header: 'Applications', sortable: true },
  { field: 'options', header: 'Options', template: true },
])

const expiredColumns = ref([
  { field: 'productType', header: 'Product type', sortable: true },
  { field: 'jobTitle', header: 'Job title', sortable: true },
  { field: 'runtime', header: 'Runtime', sortable: true },
  { field: 'views', header: 'Views', sortable: true },
  { field: 'applications', header: 'Applications', sortable: true },
  { field: 'options', header: 'Options', template: true },
])

// Sample data - you should replace this with actual data from your API/store
const inactiveProducts = ref([
  {
    productType: 'Jobcode',
    purchaseDate: '2018-05-11',
    runtime: '30 Days',
  },
  {
    productType: 'Jobcode',
    purchaseDate: '2018-05-11',
    runtime: '30 Days',
  },
  {
    productType: 'JobAd +',
    purchaseDate: '2025-03-17',
    runtime: '0 Days',
  },
])

const activeProducts = ref([
  {
    productType: 'Jobcode',
    jobTitle: 'Senior Nurse',
    runtime: '185 Days',
    views: 11,
    applications: 4,
  },
  {
    productType: 'Jobcode',
    jobTitle: 'ghost-train facility manager',
    runtime: '66 Days',
    views: 6,
    applications: 2,
  },
  {
    productType: 'Jobcode',
    jobTitle: 'Senior Nurse NG',
    runtime: '176 Days',
    views: 8,
    applications: 1,
  },
  {
    productType: 'Jobcode',
    jobTitle: 'my JC',
    runtime: '30 Days',
    views: 0,
    applications: 0,
  },
])

const expiredProducts = ref([
  {
    productType: 'JobAd +',
    jobTitle: 'Facility Manager',
    runtime: '0 Days',
    views: 51,
    applications: 7,
  },
  {
    productType: 'Jobcode',
    jobTitle: '',
    runtime: 'Days',
    views: 0,
    applications: 0,
  },
  {
    productType: 'Jobcode',
    jobTitle: '',
    runtime: 'Days',
    views: 0,
    applications: 0,
  },
])
</script>
