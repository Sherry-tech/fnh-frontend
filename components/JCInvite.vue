<template>
  <div>
    <BaseDialog
      dismissableMask
      :style="{ width: '50vw' }"
      :breakpoints="{ '1199px': '75vw', '575px': '90vw' }"
      :visible="props.visible"
      @update:visible="emit('update:visible', $event)"
    >
      <h2 class="mb-4 text-center text-xl font-semibold">Jobcodes</h2>
      <Loading v-if="loading" />
      <BaseTable
        v-else
        empty-message="No active job codes available, Book from Job Management"
        :table-data="jobCodes"
        :columns="tableColumns"
        :row-class="props.selectable ? getRowClass : undefined"
      >
        <template v-if="props.selectable" #select="{ data }">
          <div class="flex items-center justify-center">
            <BaseRadio v-model="selectedKey" :value="getRowKey(data)" name="jc-invite-select" />
          </div>
        </template>
        <template #name="{ data }">
          <span>{{ data.JobCode[0]?.jobcode_title }}</span>
        </template>
        <template v-if="!props.selectable" #actions="{ data }">
          <div class="flex items-center justify-end">
            <BaseButton severity="secondary" size="small" label="Invite" @click="openInviteModal(data)" />
          </div>
        </template>
      </BaseTable>

      <div v-if="props.selectable" class="mt-4 flex justify-center">
        <BaseButton severity="secondary" label="OK" :disabled="!selectedJobCode" @click="confirmSelection" />
      </div>
    </BaseDialog>
    <RecruiterCMInvite
      v-if="!props.selectable && selectedJobCode && inviteModalVisible"
      :visible="inviteModalVisible"
      :booking-id="selectedJobCode.bookingId.toString()"
      :jobcode-id="selectedJobCode.JobCode[0]._id.$oid"
      :job-title="selectedJobCode.JobCode[0].jobcode_title"
      :candidate-data="props.candidateData"
      @close="closeInviteModal"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useEmailStore } from '~/stores/emailStore'
import { candidateManagementRepository } from '~/repository/candidateManagement'
import type { Product } from '~/ts/types/jobManagement.types'
import type { InviteListCandidate } from '~/ts/types/candidateManagement.types'

const props = defineProps<{
  visible: boolean
  selectable?: boolean
  candidateData?: { email: string; firstName: string; lastName: string } | null
  jobCodesOverride?: Product[] | null
  senderEmail?: string
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'ok', value: Product | null): void
}>()

const emailStore = useEmailStore()
const CMRepo = candidateManagementRepository()
const inviteModalVisible = ref(false)
const jobCodes = ref<Product[]>([])
const selectedJobCode = ref<Product | null>(null)
const selectedKey = ref<string | null>(null)
const loading = ref(false)

const tableColumns = computed(() => {
  if (props.selectable) {
    return [
      { field: 'select', header: '', template: true, style: 'width: 3rem' },
      { field: 'name', header: 'Name', template: true },
    ]
  }

  return [
    { field: 'name', header: 'Name', template: true },
    { field: 'actions', header: '', template: true },
  ]
})

// Filter out JCs the sender has already completed a Video Interview for.
// Per spec: only `interviewDone === true` excludes the JC — a pending invite
// (sent but not yet completed) should still be selectable.
const filterCompletedVI = async (codes: Product[]): Promise<Product[]> => {
  const target = extractEmail(props.senderEmail)
  if (!target || !codes.length) return codes
  const results = await Promise.all(
    codes.map(async jc => {
      try {
        const res = await CMRepo.getInvitedCandidateList(String(jc.bookingId))
        const candidateList: InviteListCandidate[] = res?.data?.[0]?.candidateList ?? []
        const found = candidateList.find(c => extractEmail(c.candidateEmail) === target)
        return found?.interviewDone ? null : jc
      } catch {
        return jc
      }
    }),
  )
  return results.filter((jc): jc is Product => jc !== null)
}

watch(
  () => props.visible,
  async newValue => {
    if (newValue) {
      try {
        loading.value = true
        // An override of `null`/`undefined` means "fetch active JCs"; an explicit
        // array (even empty) means "use exactly this list" — the caller has
        // already done its own filtering.
        const overrideProvided = Array.isArray(props.jobCodesOverride)
        const baseCodes = overrideProvided
          ? [...(props.jobCodesOverride as Product[])]
          : (await emailStore.getActiveJC()) || []
        jobCodes.value = overrideProvided ? baseCodes : await filterCompletedVI(baseCodes)
        selectedJobCode.value = null
        selectedKey.value = null
      } finally {
        loading.value = false
      }
    } else {
      inviteModalVisible.value = false
    }
  },
)

const openInviteModal = (jobCode: Product) => {
  if (props.selectable) return
  selectedJobCode.value = jobCode
  inviteModalVisible.value = true
}

const closeInviteModal = () => {
  inviteModalVisible.value = false
  selectedJobCode.value = null
}

const getRowKey = (jobCode: Product) => {
  return jobCode._id.$oid
}

const selectJobCode = (id: string) => {
  const jobCode = jobCodes.value.find(jc => getRowKey(jc) === id)
  if (jobCode) {
    selectedJobCode.value = jobCode
  }
}

watch(selectedKey, newVal => {
  if (newVal) {
    const jobCode = selectJobCode(newVal)
  }
})

const getRowClass = (data: Product) => {
  const isSelected = selectedKey.value && getRowKey(data) === selectedKey.value
  return ['cursor-pointer', isSelected ? 'bg-secondary-50' : undefined].filter(Boolean).join(' ')
}

const confirmSelection = () => {
  emit('ok', selectedJobCode.value)
  emit('update:visible', false)
}

defineExpose({
  selectedJobCode,
})
</script>
