<template>
  <div v-auto-animate class="rounded-lg bg-white p-6 shadow">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
      <h4 class="text-xl font-semibold">{{ $t('admin.users') }}</h4>
      <PrimeIconField>
        <PrimeInputIcon class="iconify prime-search" />
        <PrimeInputText v-model="searchText" :placeholder="$t('admin.searchNameEmail')" class="shadow-none" />
      </PrimeIconField>
    </div>

    <div class="mb-4 flex flex-wrap gap-2">
      <BaseButton
        v-for="tab in filterTabs"
        :key="tab.key"
        :severity="filterQuery === tab.key ? 'secondary' : undefined"
        :outlined="filterQuery !== tab.key"
        size="small"
        @click="filter(tab.key)"
      >
        {{ tab.label }} ({{ tab.count }})
      </BaseButton>
    </div>

    <div v-if="loading" class="flex justify-center py-10">
      <BaseProgressSpinner />
    </div>

    <BaseTable
      v-else-if="!showCloseupCandidates"
      :tableData="filteredUsers"
      :columns="userColumns"
      :emptyMessage="$t('admin.noUsersFound')"
      paginator
      :rows="10"
      :recordLabel="$t('admin.users')"
    >
      <template #accountActivation="{ data }">
        <BaseButton
          size="small"
          :severity="data.isAccountActivated ? undefined : 'secondary'"
          :outlined="data.isAccountActivated"
          @click="data.isAccountActivated ? deactivate(data.email) : activate(data.email, true)"
        >
          {{ data.isAccountActivated ? $t('admin.deactivate') : $t('admin.activate') }}
        </BaseButton>
      </template>
      <template #emailActivation="{ data }">
        <BaseButton size="small" severity="secondary" :disabled="data.activated" @click="activate(data.email)">
          {{ data.activated ? $t('admin.activated') : $t('admin.activate') }}
        </BaseButton>
      </template>
      <template #delete="{ data }">
        <BaseButton size="small" severity="danger" @click="deleteUser(data.email)">
          {{ $t('admin.delete') }}
        </BaseButton>
      </template>
    </BaseTable>

    <BaseTable
      v-else
      :tableData="filteredCloseupCandidates"
      :columns="closeupColumns"
      :emptyMessage="$t('admin.noUsersFound')"
      paginator
      :rows="10"
      :recordLabel="$t('admin.candidates')"
    >
      <template #status="{ data }">
        <span>{{ data.upgradeReq ? $t('admin.upgradeRequested') : '' }}</span>
      </template>
      <template #coverLetter="{ data }">
        <a v-if="data.metruCoverLetter" :href="data.metruCoverLetter" target="_blank">
          <BaseIcon class="text-secondary-500 prime-download" />
        </a>
      </template>
      <template #cv="{ data }">
        <a v-if="data.metruCV" :href="data.metruCV" target="_blank">
          <BaseIcon class="text-secondary-500 prime-download" />
        </a>
      </template>
      <template #skills="{ data }">
        <a v-if="data.metruSkills" :href="data.metruSkills" target="_blank">
          <BaseIcon class="text-secondary-500 prime-download" />
        </a>
      </template>
      <template #pdf="{ data }">
        <a v-if="data.metruPDF" :href="data.metruPDF" target="_blank">
          <BaseIcon class="text-secondary-500 prime-download" />
        </a>
      </template>
      <template #verification="{ data }">
        <BaseButton
          size="small"
          :disabled="!data.readyToGrantAccess || !data.metruAccessible"
          @click="grantAccess(data)"
        >
          <span v-if="!data.metruAccessible">{{ $t('admin.user') }}</span>
          <span v-else-if="data.candidateAccessible"> <BaseIcon class="prime-check" /> {{ $t('admin.granted') }} </span>
          <span v-else-if="data.readyToGrantAccess">{{ $t('admin.grantAccess') }}</span>
          <span v-else>metru</span>
        </BaseButton>
      </template>
      <template #upload="{ data }">
        <BaseButton size="small" severity="secondary" @click="openUploadModal(data.email)">
          {{ $t('admin.edit') }}
        </BaseButton>
      </template>
    </BaseTable>

    <BaseDialog v-model:visible="showUploadModal" modal :header="$t('admin.uploadDocsTitle')" class="w-full max-w-4xl">
      <AdminUploadDocsModal
        v-if="currentCandidate"
        :candidateEmail="currentCandidateEmail!"
        :candidateCloseup="currentCandidate"
        @get-candidates="getCandidates"
        @close-popup="showUploadModal = false"
      />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type {
  AdminCloseupCandidateRow,
  AdminCloseupData,
  AdminUserResponse,
  AdminUserRow,
} from '~/ts/types/admin.types'

const adminStore = useAdminStore()
const { showSuccess, showWarning } = useMetruToast()
const { confirm } = useConfirm()
const { t } = useI18n()

const loading = ref(false)
const allUsers = ref<AdminUserRow[]>([])
const candidatesCount = ref(0)
const recruitersCount = ref(0)
const closeupCandidates = ref<AdminCloseupCandidateRow[]>([])
const filterQuery = ref<'all' | 'recruiters' | 'candidates' | 'close-up'>('all')
const searchText = ref('')
const showUploadModal = ref(false)
const currentCandidateEmail = ref<string | null>(null)

const showCloseupCandidates = computed(() => filterQuery.value === 'close-up')

const currentCandidate = computed(
  () => closeupCandidates.value.find(c => c.email === currentCandidateEmail.value) || null,
)

const filterTabs = computed(() => [
  { key: 'all' as const, label: t('admin.all'), count: candidatesCount.value + recruitersCount.value },
  { key: 'recruiters' as const, label: t('admin.recruiters'), count: recruitersCount.value },
  { key: 'candidates' as const, label: t('admin.candidates'), count: candidatesCount.value },
  { key: 'close-up' as const, label: t('admin.closeupCandidates'), count: closeupCandidates.value.length },
])

const userColumns = computed(() => [
  { field: 'name', header: t('admin.name'), sortable: true },
  { field: 'email', header: t('admin.email'), sortable: true },
  { field: 'userType', header: t('admin.userType'), sortable: true },
  { field: 'registrationDate', header: t('admin.registrationDate') },
  { field: 'accountActivation', header: t('admin.accountActivation'), template: true },
  { field: 'emailActivation', header: t('admin.emailActivation'), template: true },
  { field: 'delete', header: '', template: true },
])

const closeupColumns = computed(() => [
  { field: 'name', header: t('admin.name'), sortable: true },
  { field: 'email', header: t('admin.email'), sortable: true },
  { field: 'status', header: t('admin.status'), template: true },
  { field: 'coverLetter', header: t('admin.coverLetter'), template: true },
  { field: 'cv', header: t('admin.cv'), template: true },
  { field: 'skills', header: t('admin.skills'), template: true },
  { field: 'pdf', header: t('admin.pdf'), template: true },
  { field: 'verification', header: t('admin.verification'), template: true },
  { field: 'upload', header: '', template: true },
])

const filteredUsers = computed(() => {
  let users = allUsers.value
  if (filterQuery.value === 'recruiters') users = users.filter(u => u.userType === 'Recruiter')
  if (filterQuery.value === 'candidates') users = users.filter(u => u.userType === 'Candidate')
  if (searchText.value) {
    const query = searchText.value.toLowerCase()
    users = users.filter(u => u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query))
  }
  return [...users].sort((a, b) => b.registrationDateTimestamp - a.registrationDateTimestamp)
})

const filteredCloseupCandidates = computed(() => {
  if (!searchText.value) return closeupCandidates.value
  const query = searchText.value.toLowerCase()
  return closeupCandidates.value.filter(
    c => c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query),
  )
})

const filter = (query: typeof filterQuery.value) => {
  filterQuery.value = query
}

const mapUser = (user: AdminUserResponse): AdminUserRow => ({
  id: user._id.$oid,
  name: `${user.firstName} ${user.lastName}`,
  email: user.email,
  userType: user.userType,
  activated: user.emailActivation,
  isAccountActivated: user.isActive,
  registrationDateTimestamp: new Date(user.createdDate.$date).getTime(),
  registrationDate: dayjs(user.createdDate.$date).format('DD-MM-YYYY'),
})

const getCandidates = async () => {
  const response = await adminStore.getCandidatesList()
  if (!response) return
  const closeups: (AdminCloseupData & { pages?: Record<string, string> })[] = []
  const candidates = response.map(c => {
    if (c.closeupData && c.closeupData.length) {
      const data = { ...c.closeupData[0] }
      data.name = `${c.firstName} ${c.lastName}`
      data.candidateId = c._id.$oid
      closeups.push({ ...data, pages: c.closeupPages?.[0] })
    }
    return mapUser(c)
  })
  candidatesCount.value = candidates.length

  closeupCandidates.value = closeups.map(c => ({
    candidateId: c.candidateId || '',
    name: c.name || '',
    email: c.candidateEmail,
    candidatePDF: c.candidatePDF,
    candidateVideoCV: c.candidateVideoCV,
    candidateVideoCoverLetter: c.candidateVideoCoverLetter,
    candidateVideoSkills: c.candidateVideoSkills,
    metruPDF: c.metruPDF,
    metruCV: c.metruVideoCV,
    metruCoverLetter: c.metruVideoCoverLetter,
    metruSkills: c.metruVideoSkills,
    pages: c.pages,
    metruAccessible: c.metruAccessible,
    candidateAccessible: c.candidateAccessible,
    readyToGrantAccess:
      c.metruPDF !== '' && c.metruVideoCV !== '' && c.metruVideoCoverLetter !== '' && c.metruVideoSkills !== '',
    upgradeReq: c.upgradeDone === false && c.upgradeCount > 0,
  }))

  allUsers.value = [...allUsers.value.filter(u => u.userType !== 'Candidate'), ...candidates]
}

const getRecruiters = async () => {
  const response = await adminStore.getRecruitersList()
  if (!response) return
  const recruiters = response.map(mapUser)
  recruitersCount.value = recruiters.length
  allUsers.value = [...allUsers.value.filter(u => u.userType !== 'Recruiter'), ...recruiters]
}

onBeforeMount(() => {
  loading.value = true
  // Render incrementally: drop the spinner as soon as the first list responds
  // instead of blocking on the slower call. Both fetches update `allUsers` and the
  // tab counts reactively, so whichever arrives second streams in on its own.
  const reveal = () => (loading.value = false)
  getRecruiters().catch(() => {}).finally(reveal)
  getCandidates().catch(() => {}).finally(reveal)
})

const toggleActivatedItem = (email: string, state: boolean, key: 'activated' | 'isAccountActivated') => {
  allUsers.value.forEach(u => {
    if (u.email === email) u[key] = state
  })
}

const activate = async (email: string, isAccount = false) => {
  const response = await adminStore.activateUserAccount(email)
  if (response?.status === 200) {
    toggleActivatedItem(email, true, isAccount ? 'isAccountActivated' : 'activated')
    showSuccess({ message: t('admin.userActivated') })
  }
}

const deactivate = async (email: string) => {
  const response = await adminStore.deactivateUserAccount(email)
  if (response?.status === 200) {
    toggleActivatedItem(email, false, 'isAccountActivated')
    showSuccess({ message: t('admin.userDeactivated') })
  }
}

const deleteUser = async (email: string) => {
  const response = await confirm({
    title: t('admin.deleteUser'),
    message: t('admin.deleteUserConfirm', { email }),
  })
  if (!response.accepted) return
  const result = await adminStore.deleteUserAccount(email)
  if (result?.status === 200) {
    allUsers.value = allUsers.value.filter(u => u.email !== email)
    showSuccess({ message: t('admin.userDeleted') })
  }
}

const grantAccess = async (row: AdminCloseupCandidateRow) => {
  if (row.candidateAccessible) {
    showWarning({ title: t('admin.alreadyGranted'), message: t('admin.alreadyGrantedText') })
    return
  }
  if (row.metruPDF && row.metruCV && row.metruCoverLetter && row.metruSkills) {
    const formData = new FormData()
    formData.append('candidateEmail', row.email)
    formData.append('candidateAccessible', 'true')
    await adminStore.closeupUpload(formData)
    showSuccess({ message: t('admin.accessGranted') })
    await getCandidates()
  } else {
    showWarning({ message: t('admin.grantAccessError') })
  }
}

const openUploadModal = (email: string) => {
  currentCandidateEmail.value = email
  showUploadModal.value = true
}
</script>
