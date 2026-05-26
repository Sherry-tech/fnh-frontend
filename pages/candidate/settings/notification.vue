<template>
  <BaseCard class="mb-6">
    <template #content>
      <BaseHeading :text="$t('candidate.settings.emailAlerts')">
        <BaseButton @click="isEditing = true">{{ $t('candidate.settings.edit') }}</BaseButton>
      </BaseHeading>
      <div v-if="!isCI" class="my-8 grid grid-cols-1 items-center sm:grid-cols-2">
        <span>{{ $t('candidate.settings.mailNotification') }}</span>
        <BaseToggleSwitch v-model="mailBoxNotification" class="justify-self-end" :disabled="!isEditing" />
      </div>

      <div class="mb-8 mt-8 grid grid-cols-1 items-center sm:grid-cols-2">
        <span>{{ $t('candidate.settings.TCNotification', { company: companyName }) }}</span>
        <BaseToggleSwitch v-model="policyChangeNotification" class="justify-self-end" :disabled="!isEditing" />
      </div>

      <div v-if="isEditing" class="flex items-center justify-end gap-4">
        <BaseButton @click="isEditing = false">{{ $t('global.buttons.cancel') }}</BaseButton>
        <BaseButton :loading="isPolicyUpdating" severity="secondary" @click="handleNotificationSave">{{
          $t('global.buttons.save')
        }}</BaseButton>
      </div>
    </template>
  </BaseCard>
</template>

<script lang="ts" setup>
const mailBoxNotification = ref<boolean>(false)
const policyChangeNotification = ref<boolean>(false)
const isEditing = ref<boolean>(false)
const auth = useAuthStore()
const candidateStore = useCandidateStore()
const { isCI, candidateDetails } = storeToRefs(candidateStore)
const isPolicyUpdating = ref<boolean>(false)
const { t } = useI18n()
const { showWarning } = useMetruToast()

const companyName = computed(() =>
  isCI.value ? candidateDetails.value?.corporateInfo?.[0]?.compName || 'Find & Hire' : 'Find & Hire',
)

const warningCompanyName = computed(() =>
  isCI.value ? candidateDetails.value?.corporateInfo?.[0]?.compName || 'F&H' : 'F&H',
)

onMounted(async () => {
  await getUpdatedSettings()
})

const getUpdatedSettings = async () => {
  try {
    const settings = await auth.getSettings()
    if (settings && settings.length) {
      mailBoxNotification.value = settings[1].emailMessage
      policyChangeNotification.value = settings[0].metruTerms
    }
  } catch (e) {
    console.error('settings get error', e)
  }
}

const handleNotificationSave = async () => {
  if (!policyChangeNotification.value) {
    showWarning({ message: t('candidate.settings.termsAlwaysTrue', { company: warningCompanyName.value }) })
    policyChangeNotification.value = true
    return
  }
  try {
    isPolicyUpdating.value = true
    await auth.updateSettings({
      emailMessage: mailBoxNotification.value,
      metruTerms: policyChangeNotification.value,
    })
    isPolicyUpdating.value = false
    isEditing.value = false
  } catch (e) {
    console.error('notification update error', e)
    isPolicyUpdating.value = false
    await getUpdatedSettings()
    isEditing.value = false
  }
}
</script>
