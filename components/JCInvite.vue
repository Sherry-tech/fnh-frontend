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
      >
        <template #name="{ data }">
          <span>{{ data.JobCode[0]?.jobcode_title }}</span>
        </template>
        <template #actions="{ data }">
          <div class="flex items-center justify-end">
            <BaseButton severity="secondary" size="small" label="Invite" @click="openInviteModal(data)" />
          </div>
        </template>
      </BaseTable>
    </BaseDialog>
    <RecruiterCMInvite
      v-if="selectedJobCode"
      :visible="inviteModalVisible"
      :booking-id="selectedJobCode.bookingId.toString()"
      :jobcode-id="selectedJobCode.JobCode[0]._id.$oid"
      :job-title="selectedJobCode.JobCode[0].jobcode_title"
      @close="inviteModalVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useEmailStore } from '~/stores/emailStore'
import type { Product } from '~/ts/types/jobManagement.types'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits(['update:visible'])

const emailStore = useEmailStore()
const inviteModalVisible = ref(false)
const jobCodes = ref<Product[]>([])
const selectedJobCode = ref<Product | null>(null)
const loading = ref(false)

const tableColumns = [
  { field: 'name', header: 'Name', template: true },
  { field: 'actions', header: '', template: true },
]

watch(
  () => props.visible,
  async newValue => {
    if (newValue) {
      try {
        loading.value = true
        jobCodes.value = (await emailStore.getActiveJC()) || []
      } finally {
        loading.value = false
      }
    }
  },
)

const openInviteModal = (jobCode: Product) => {
  selectedJobCode.value = jobCode
  inviteModalVisible.value = true
}
</script>
