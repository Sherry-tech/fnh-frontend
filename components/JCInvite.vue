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
import type { Product } from '~/ts/types/jobManagement.types'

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

watch(
  () => props.visible,
  async newValue => {
    if (newValue) {
      try {
        loading.value = true
        // Resolution order:
        //   1. Explicit `jobCodesOverride` array (even empty) — caller has already
        //      done its own filtering, trust it as-is.
        //   2. `senderEmail` provided — delegate to emailStore.getJCsNotInterviewed
        //      which excludes JCs the candidate has already completed VI for
        //      (checks both the recruiter-invited list AND the self-applied list).
        //   3. Neither — show all active JCs (e.g. recruitingSearch invite flow).
        const overrideProvided = Array.isArray(props.jobCodesOverride)
        if (overrideProvided) {
          jobCodes.value = [...(props.jobCodesOverride as Product[])]
        } else if (props.senderEmail) {
          jobCodes.value = await emailStore.getJCsNotInterviewed(props.senderEmail)
        } else {
          jobCodes.value = (await emailStore.getActiveJC()) || []
        }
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
