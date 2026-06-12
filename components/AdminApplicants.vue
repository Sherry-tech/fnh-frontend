<template>
  <div v-auto-animate>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
      <div>
        <h4 class="text-xl font-semibold">{{ $t('admin.bookingId') }}</h4>
        <p class="text-sm text-surface-600">{{ bookingId }}</p>
      </div>
      <BaseButton outlined @click="$emit('closePage')">
        {{ $t('admin.backToProductList') }}
      </BaseButton>
    </div>

    <div v-if="!candidates.length" class="py-10 text-center text-surface-600">
      {{ $t('admin.noApplicantsFound') }}
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        v-for="candidate in candidates"
        :key="candidate.uniqId"
        class="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
      >
        <div class="flex items-center gap-4">
          <img
            :src="candidate.profilePic || '/images/default-pic.png'"
            alt="profile-pic"
            class="h-14 w-14 rounded-full object-cover"
          />
          <div>
            <p class="font-semibold">{{ candidate.firstName }} {{ candidate.lastName }}</p>
            <p class="text-sm text-surface-600">{{ candidate.email }}</p>
            <p v-if="candidate.telephone" class="text-sm text-surface-600">{{ candidate.telephone }}</p>
            <p class="text-sm text-surface-600">{{ $t('admin.appliedOn') }}: {{ candidate.appliedDate }}</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <a v-if="candidate.profileVideo" :href="candidate.profileVideo" target="_blank">
            <BaseButton size="small" outlined>{{ $t('admin.profileVideo') }}</BaseButton>
          </a>
          <a v-if="candidate.candidateVideo" :href="candidate.candidateVideo" target="_blank">
            <BaseButton size="small" outlined>{{ $t('admin.interviewVideo') }}</BaseButton>
          </a>
          <BaseButton size="small" severity="danger" @click="deleteApplication(candidate)">
            {{ $t('admin.deleteApplication') }}
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdminApplicantRow } from '~/ts/types/admin.types'

const props = defineProps<{
  candidates: AdminApplicantRow[]
  bookingId: string
  companyId: string
}>()

const emit = defineEmits<{
  closePage: []
  deleteApplication: [candidateEmail: string]
}>()

const adminStore = useAdminStore()
const { showSuccess } = useMetruToast()
const { confirm } = useConfirm()
const { t } = useI18n()

const deleteApplication = async (candidate: AdminApplicantRow) => {
  const response = await confirm({
    title: t('admin.deleteApplication'),
    message: t('admin.deleteApplicationConfirm'),
  })
  if (!response.accepted) return
  const result = await adminStore.deleteApplicant({
    candidateEmail: candidate.email,
    bookingId: props.bookingId,
  })
  if (result === 'Deleted') {
    showSuccess({ message: t('admin.applicationDeleted') })
    emit('deleteApplication', candidate.email)
  }
}
</script>
