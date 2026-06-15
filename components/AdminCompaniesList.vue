<template>
  <div v-auto-animate class="rounded-lg bg-white p-6 shadow">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
      <h4 class="text-xl font-semibold">{{ $t('admin.companies') }}</h4>
      <PrimeIconField>
        <PrimeInputIcon class="iconify prime-search" />
        <PrimeInputText v-model="searchText" :placeholder="$t('admin.searchCompany')" class="w-80 shadow-none" />
      </PrimeIconField>
    </div>

    <div v-if="loading" class="flex justify-center py-10">
      <BaseProgressSpinner />
    </div>

    <BaseTable
      v-else
      :tableData="filteredCompanies"
      :columns="columns"
      :emptyMessage="$t('admin.noCompaniesFound')"
      :rowClass="() => 'cursor-pointer'"
      paginator
      :rows="10"
      :recordLabel="$t('admin.companies')"
      @row-click="rowClicked"
    >
      <template #activated="{ data }">
        <BaseButton size="small" :disabled="data.activated" @click.stop="activate(data.companyId)">
          {{ $t('admin.activate') }}
        </BaseButton>
      </template>
    </BaseTable>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { AdminCompanyRow } from '~/ts/types/admin.types'

const adminStore = useAdminStore()
const router = useRouter()
const { showSuccess } = useMetruToast()
const { t } = useI18n()

const loading = ref(false)
const searchText = ref('')
const companies = ref<AdminCompanyRow[]>([])

const columns = computed(() => [
  { field: 'sr', header: t('admin.srNo') },
  { field: 'companyName', header: t('admin.name'), sortable: true },
  { field: 'companyId', header: t('admin.id'), sortable: true },
  { field: 'jobCodes', header: t('admin.jobcodes') },
  { field: 'jobAds', header: t('admin.jobAds') },
  { field: 'jobVideos', header: t('admin.jobVideos') },
  { field: 'registrationDate', header: t('admin.registration') },
  { field: 'activated', header: t('admin.activated'), template: true },
])

const filteredCompanies = computed(() => {
  if (!searchText.value) return companies.value
  const query = searchText.value.toLowerCase()
  return companies.value.filter(
    c => c.companyName?.toLowerCase().includes(query) || c.companyId.toLowerCase().includes(query),
  )
})

onBeforeMount(async () => {
  loading.value = true
  try {
    const response = await adminStore.getCompaniesList()
    if (!response) return
    companies.value = response.map((c, index) => ({
      sr: index + 1,
      companyId: c._id.$oid,
      companyName: c.companyName,
      jobAds: `${c.numberOfactiveJobad + c.numberOfinactiveJobad + c.numberOfexpiredJobad} | ${c.numberOfactiveJobad} | ${c.numberOfinactiveJobad} | ${c.numberOfexpiredJobad}`,
      jobCodes: `${c.numberOfactiveJobcode + c.numberOfInactiveJobcode + c.numberOfexpiredJobcode} | ${c.numberOfactiveJobcode} | ${c.numberOfInactiveJobcode} | ${c.numberOfexpiredJobcode}`,
      jobVideos: c.numberOfcreatedJobreel,
      registrationDate: dayjs(c.registrationDate.$date).format('DD-MM-YYYY'),
      activated: c.isActive,
    }))
  } finally {
    loading.value = false
  }
})

const activate = async (companyId: string) => {
  await adminStore.activateCompany(companyId)
  companies.value.forEach(c => {
    if (c.companyId === companyId) c.activated = true
  })
  showSuccess({ message: t('admin.companyActivated') })
}

const rowClicked = (event: { data: AdminCompanyRow; originalEvent: Event }) => {
  const target = event.originalEvent?.target as HTMLElement | null
  // Ignore clicks on the activate button column
  if (target?.closest('button')) return
  adminStore.selectCompany({ companyId: event.data.companyId, companyName: event.data.companyName })
  router.push(`/admin/companies/${event.data.companyId}/users`)
}
</script>
