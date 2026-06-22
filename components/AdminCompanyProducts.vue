<template>
  <div v-auto-animate class="rounded-lg bg-white p-6 shadow">
    <template v-if="!showApplicantsPage">
      <AdminCompanyHeader :users="users" :products="products" />

      <div v-if="loading" class="flex justify-center py-10">
        <BaseProgressSpinner />
      </div>
      <BaseTable
        v-else
        class="mt-4"
        :tableData="products"
        :columns="columns"
        :emptyMessage="$t('admin.noProductsFound')"
        paginator
        :rows="10"
        :recordLabel="$t('admin.products')"
      >
        <template #transcription="{ data }">
          <BaseButton size="small" :disabled="data.applicants === 0" @click="openTranscription(data)">
            {{ $t('admin.open') }}
          </BaseButton>
        </template>
      </BaseTable>
    </template>

    <AdminApplicants
      v-else
      :candidates="candidates"
      :bookingId="bookingId!"
      :companyId="companyId"
      @close-page="showApplicantsPage = false"
      @delete-application="deleteApplication"
    />
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { AdminApplicantRow, AdminProductRow } from '~/ts/types/admin.types'

const adminStore = useAdminStore()
const { users, products, companyId, getUsersByCompanyId, getProductsByCompanyId } = useAdminCompany()
const { companyInfo } = storeToRefs(adminStore)
const { t } = useI18n()

const loading = ref(false)
const showApplicantsPage = ref(false)
const candidates = ref<AdminApplicantRow[]>([])
const bookingId = ref<string | null>(null)

// CI companies don't use the runtime / left-runtime concept — their products run
// indefinitely, so those columns just show meaningless 0 / negative values. Hide them.
const isCI = computed(() => Boolean(companyInfo.value?.corporateIdentityStyle))

const columns = computed(() => [
  { field: 'sr', header: t('admin.nr') },
  { field: 'bookingId', header: t('admin.bookingId') },
  { field: 'bookingDate', header: t('admin.date') },
  { field: 'productType', header: t('admin.productType'), sortable: true },
  ...(isCI.value ? [] : [{ field: 'runtime', header: t('admin.runtime') }]),
  { field: 'isActive', header: t('admin.status'), sortable: true },
  ...(isCI.value ? [] : [{ field: 'leftRuntime', header: t('admin.leftRuntime') }]),
  { field: 'views', header: t('admin.views') },
  { field: 'applicants', header: t('admin.applicants') },
  { field: 'transcription', header: t('admin.transcription'), template: true },
])

onBeforeMount(async () => {
  loading.value = true
  try {
    await Promise.all([getUsersByCompanyId(), getProductsByCompanyId()])
  } finally {
    loading.value = false
  }
})

const openTranscription = async (row: AdminProductRow) => {
  bookingId.value = String(row.bookingId)
  const response = await adminStore.getAppliedListByProduct({
    bookingId: bookingId.value,
    companyId: companyId.value,
  })
  if (!response) return
  mapResponseToCandidates(response)
  showApplicantsPage.value = true
}

const mapResponseToCandidates = (response: any[]) => {
  candidates.value = response.map((res, index) => {
    const candidate = res.candidate[0]
    const candidateInfo = candidate.canInfo?.[0] || {}
    return {
      id: index + 1,
      uniqId: candidate._id.$oid,
      email: candidate.email,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      profileVideo: res.candidateProfileVideo,
      appliedDate: dayjs(res.created_at.$date).format('DD-MM-YYYY'),
      candidateVideo: res.video_path,
      uploadedVideos: res.UploadedVideo,
      profilePic: res.candidateProfilePic || candidateInfo.cProfilePic,
      telephone: candidateInfo.cTelephone,
      profession: candidateInfo.profession,
      careerStage: candidateInfo.careerStage,
      jobcodeId: res.jobCodeId,
    }
  })
}

const deleteApplication = (candidateEmail: string) => {
  candidates.value = candidates.value.filter(c => c.email !== candidateEmail)
}
</script>
