<template>
  <BaseSection :title="$t('jobManagement.title')" :border="false">
    <template #icons>
      <div class="flex items-center gap-2">
        <i class="pi pi-envelope" />
        <span>{{ $t('global.general.contactUs') }}</span>
      </div>
    </template>
  </BaseSection>
  <div v-if="!showArchive">
    <BaseSection class="mt-4">
      <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.inactiveProducts') }}</div>
      <BaseTable :tableData="mappedInactiveList" :columns="inactiveColumns">
        <template #options="{ data, index }">
          <div class="flex items-center gap-1.5">
            <i class="pi pi-pencil" style="font-size: 1rem" />
            <i class="pi pi-users" style="font-size: 1rem" />
            <i class="pi pi-trash" style="font-size: 1rem" />
          </div>
        </template>
      </BaseTable>
    </BaseSection>

    <BaseSection class="mt-4">
      <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.activeProducts') }}</div>
      <BaseTable :tableData="mappedActiveList" :columns="activeColumns">
        <template #options="{ data, index }">
          <div class="flex items-center gap-1.5">
            <i class="pi pi-pencil" style="font-size: 1rem" />
            <i class="pi pi-users" style="font-size: 1rem" />
            <i class="pi pi-trash" style="font-size: 1rem" />
          </div>
        </template>
      </BaseTable>
    </BaseSection>

    <BaseSection class="mt-4">
      <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.expiredProducts') }}</div>
      <BaseTable :tableData="mappedExpiredList" :columns="expiredColumns">
        <template #options="{ data, index }">
          <div class="flex items-center gap-1.5">
            <i class="pi pi-pencil" style="font-size: 1rem" />
            <i class="pi pi-users" style="font-size: 1rem" />
            <i class="pi pi-trash" style="font-size: 1rem" />
          </div>
        </template>
      </BaseTable>
    </BaseSection>

    <div class="flex items-center justify-center">
      <BaseButton :label="$t('jobManagement.showArchive')" @click="showArchive = !showArchive" />
    </div>
  </div>

  <div v-else>
    <BaseSection class="mt-4">
      <div class="mb-4 text-xl font-semibold">{{ $t('jobManagement.archiveProduct') }}</div>
      <BaseTable :tableData="mappedArchivedList" :columns="expiredColumns">
        <template #options="{ data, index }">
          <div class="flex items-center gap-1.5">
            <i class="pi pi-pencil" style="font-size: 1rem" />
            <i class="pi pi-users" style="font-size: 1rem" />
            <i class="pi pi-trash" style="font-size: 1rem" />
          </div>
        </template>
      </BaseTable>
    </BaseSection>
    <div class="flex items-center justify-center">
      <BaseButton :label="$t('global.general.back')" @click="showArchive = !showArchive" />
    </div>
  </div>
</template>

<script setup lang="ts">
import useJobManagementStore from '~/stores/jobManagementStore'
const { $dayjs } = useNuxtApp()
const JMStore = useJobManagementStore()
const { activeList, inactiveList, archiveList, expiredList } = storeToRefs(JMStore)
const { getActiveList, getInactiveList, getExpiredList, getArchiveList } = JMStore

onMounted(async () => {
  await Promise.all([getActiveList, getInactiveList, getExpiredList, getArchiveList])
})

const mappedActiveList = computed(() => {
  if (activeList.value.length) {
    let activeProducts = activeList.value

    for (let i = 0; i < activeProducts.length; i++) {
      let product = activeProducts[i]
      const jobcode = product.JobCode.length > 0 && product.JobCode[0]
      const jobad = product.JobAd.length > 0 && product.JobAd[0]

      let publishedDate: Date | null = null

      if (jobcode && jobcode.publishDate) {
        publishedDate = $dayjs(jobcode.publishDate.$date).toDate()
      }
      if (jobad && jobad.publishDate) {
        publishedDate = $dayjs(jobad.publishDate.$date).toDate()
      }

      let runtime = product.runTime

      const remTime = getRemainingRuntime(publishedDate!, runtime)

      if (remTime > 0) {
        product.views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
        product.applications = jobcode ? jobcode.candidate_count : jobad ? jobad.appliedCandidateEmail.length : 0
        product.jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
        product.remTime = remTime
      } else expiredList.value.push(product)
    }
    return activeList.value
  } else return []
})

const mappedInactiveList = computed(() => {
  if (inactiveList.value.length) {
    let inactiveProducts = inactiveList.value
    for (let i = 0; i < inactiveProducts.length; i++) {
      let prod = inactiveProducts[i]
      prod.purchaseDate = $dayjs(prod.bookingDate.$date).format('YYYY-MM-DD')
    }
    return inactiveProducts
  } else return []
})

const mappedExpiredList = computed(() => {
  if (expiredList.value.length) {
    let expiredProducts = expiredList.value
    for (var i = 0; i < expiredProducts.length; i++) {
      let prod = expiredProducts[i]

      const jobcode = prod.JobCode.length > 0 && prod.JobCode[0]
      const jobad = prod.JobAd.length > 0 && prod.JobAd[0]

      prod.views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
      prod.applications = jobcode ? jobcode.candidate_count : jobad ? jobad.jobAdViewCount : 0
      prod.jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
      prod.remTime = 0
    }
    return expiredProducts
  } else return []
})

const mappedArchivedList = computed(() => {
  if (archiveList.value.length) {
    let archiveProducts = archiveList.value
    for (var i = 0; i < archiveProducts.length; i++) {
      let prod = archiveProducts[i]
      const jobcode = prod.JobCode.length > 0 && prod.JobCode[0]
      const jobad = prod.JobAd.length > 0 && prod.JobAd[0]

      prod.views = jobcode ? jobcode.qr_count : jobad ? jobad.jobAdViewCount : 0
      prod.applications = jobcode ? jobcode.candidate_count : jobad ? jobad.jobAdViewCount : 0
      prod.jobTitle = jobcode ? jobcode.jobcode_title : jobad ? jobad.jobTitle : ''
      prod.remTime = 0
    }
    return archiveProducts
  } else return []
})

const inactiveColumns = ref([
  { field: 'productType', header: 'Product type', sortable: true },
  { field: 'purchaseDate', header: 'Purchase Date', sortable: true },
  { field: 'runtime', header: 'Runtime', sortable: true },
  { field: 'options', header: 'Options', template: true },
])

const activeColumns = ref([
  { field: 'productType', header: 'Product type', sortable: true },
  { field: 'jobTitle', header: 'Job title', sortable: true },
  { field: 'remTime', header: 'Runtime', sortable: true },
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

const showArchive = ref<boolean>(false)
</script>
