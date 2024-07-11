<template>
  <BaseCard class="mb-6">
    <template #content>
      <BaseHeading :text="$t('candidate.settings.emailAlerts')">
        <BaseButton @click="isEditing = true">{{ $t('candidate.settings.edit') }}</BaseButton>
      </BaseHeading>
      <div class="my-8 flex flex-col items-center justify-between sm:flex-row">
        <span class="self-start sm:self-auto">{{ $t('candidate.settings.mailNotification') }}</span>
        <BaseToggleSwitch v-model="mailBoxNotification" class="self-end sm:self-auto" :disabled="!isEditing" />
      </div>

      <div class="mb-8 flex flex-col items-center justify-between sm:flex-row">
        <span class="self-start sm:self-auto">{{ $t('candidate.settings.TCNotification') }}</span>
        <BaseToggleSwitch v-model="policyChangeNotification" class="self-end sm:self-auto" :disabled="!isEditing" />
      </div>

      <div v-if="isEditing" class="flex items-center justify-end gap-4">
        <BaseButton @click="isEditing = false">{{ $t('candidate.settings.cancel') }}</BaseButton>
        <BaseButton :loading="isPolicyUpdating" @click="handleNotificationSave">{{
          $t('candidate.settings.save')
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
const isPolicyUpdating = ref<boolean>(false)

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
