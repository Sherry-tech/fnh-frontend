<template>
  <div v-auto-animate>
    <p class="mb-4 font-semibold">{{ $t('admin.addRemoveFeatures') }}</p>
    <div class="flex flex-col gap-3 rounded-lg bg-surface-50 p-4">
      <div class="flex items-center justify-between">
        <p>{{ $t('admin.companyId') }}</p>
        <p class="text-sm text-surface-600">{{ companyId }}</p>
      </div>
      <div class="flex items-center justify-between">
        <p>CI</p>
        <BaseToggleSwitch
          v-model="toggle.ci"
          :disabled="Boolean(companyInfo.progressFlowEnabled || companyInfo.corporateIdentityStyle)"
        />
      </div>
      <template v-if="toggle.ci">
        <div v-for="option in ciOptions" :key="option" class="flex items-center justify-between">
          <p>{{ option }}</p>
          <BaseToggleSwitch :modelValue="toggle.ci" disabled />
        </div>
        <div class="flex items-center justify-between">
          <p>Close-up</p>
          <BaseToggleSwitch v-model="toggle.cu" />
        </div>
        <div class="flex items-center justify-between">
          <p>Progressflow</p>
          <BaseToggleSwitch v-model="toggle.pf" />
        </div>
      </template>
    </div>

    <div class="mt-4 flex justify-end gap-3">
      <BaseButton outlined @click="$emit('closePopup')">{{ $t('admin.cancel') }}</BaseButton>
      <BaseButton :loading="saving" @click="handleFeatures">{{ $t('admin.apply') }}</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ActivateFeaturesPayload, AdminCompanyInfo } from '~/ts/types/admin.types'

const props = defineProps<{
  companyInfo: AdminCompanyInfo
}>()

const emit = defineEmits<{
  closePopup: []
  updated: []
}>()

const adminStore = useAdminStore()
const route = useRoute()
const { showSuccess, showWarning } = useMetruToast()
const { t } = useI18n()

const companyId = computed(() => String(route.params.companyId))
const saving = ref(false)

const toggle = reactive({
  ci: false,
  pf: false,
  cu: false,
})

const ciOptions = [
  'Corporate Identity Style',
  'Showrooms',
  'Booking Enabled',
  'Candidate Edit',
  'Re-use Video Interview',
]

onBeforeMount(() => {
  toggle.ci = Boolean(props.companyInfo.corporateIdentityStyle)
  toggle.pf = Boolean(props.companyInfo.progressFlowEnabled)
  toggle.cu = Boolean(props.companyInfo.companyCloseUp)
})

// The API only accepts one feature flag per request, so multi-feature
// upgrades are sent as sequential calls (parity with v1).
const activateFeatures = async (payloads: Omit<ActivateFeaturesPayload, 'companyId'>[], successMsg: string) => {
  saving.value = true
  try {
    for (const payload of payloads) {
      await adminStore.activateCIFeatures({ ...payload, companyId: companyId.value })
    }
    emit('updated')
    showSuccess({ message: successMsg })
    emit('closePopup')
  } finally {
    saving.value = false
  }
}

const handleFeatures = async () => {
  const info = props.companyInfo
  // not CI && CI toggle on -> upgrade to CI company (each feature in its own request)
  if (!info.corporateIdentityStyle && toggle.ci) {
    return activateFeatures(
      [
        { corporateIdentityStyle: true },
        { enableShowRoom: true },
        { bookingEnabled: true },
        { candidateEdit: true },
        { reuseVideoInterview: true },
      ],
      t('admin.ciUpgradeSuccess'),
    )
  }
  // is CI && PF toggle on -> add progressflow
  if (info.corporateIdentityStyle && !info.progressFlowEnabled && toggle.pf) {
    return activateFeatures([{ progressFlowEnabled: true }], t('admin.pfUpgradeSuccess'))
  }
  // is CI && CU toggle on -> add close-up
  if (info.corporateIdentityStyle && !info.companyCloseUp && toggle.cu) {
    return activateFeatures([{ companyCloseUp: true }], t('admin.cuUpgradeSuccess'))
  }
  // is CI && CI toggle off -> downgrade to regular company
  if (info.corporateIdentityStyle && !toggle.ci) {
    return activateFeatures([{ corporateIdentityStyle: false }], t('admin.ciDeactivated'))
  }
  // has progressflow && PF toggle off -> remove progressflow
  if (info.progressFlowEnabled && !toggle.pf) {
    return activateFeatures([{ progressFlowEnabled: false }], t('admin.pfDeactivated'))
  }
  showWarning({ message: t('admin.nothingToDo') })
}
</script>
