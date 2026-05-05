<script setup lang="ts">
import { storeToRefs } from 'pinia'
import type { SettingsPayload } from '~/ts/types/auth.types'

const authStore = useAuthStore()
const { getSettings, updateSettings } = authStore
const { userEmail } = storeToRefs(authStore)
const { t } = useI18n()

const isEditing = ref(false)
const loading = ref(true)

const settings = ref<SettingsPayload>({
  emailMessage: false,
  metruTerms: false,
  candidateNotesRating: false,
  candidateApplication: false,
})

const initialSettings = ref<SettingsPayload>({
  emailMessage: false,
  metruTerms: false,
  candidateNotesRating: false,
  candidateApplication: false,
})

const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

const cancelEdit = () => {
  settings.value = { ...initialSettings.value }
  toggleEdit()
}

const saveSettings = async () => {
  if (userEmail.value) {
    await updateSettings(settings.value)
    initialSettings.value = { ...settings.value }
    toggleEdit()
  }
}

onMounted(async () => {
  loading.value = true
  const response = await getSettings()
  if (response) {
    const newSettings = response.reduce((acc, item) => {
      return { ...acc, ...item }
    }, {})
    settings.value = { ...settings.value, ...newSettings }
    initialSettings.value = { ...settings.value }
  }
  loading.value = false
})

const settingsList = computed(() => [
  // {
  //   label: 'For a new message in my metru mailbox.',
  //   model: 'emailMessage',
  //   value: settings.value.emailMessage ? 'Yes' : 'No',
  // },
  {
    label: t('recruiter.settings.notificationsPage.newApplication'),
    model: 'candidateApplication',
    value: settings.value.candidateApplication
      ? t('recruiter.settings.notificationsPage.yes')
      : t('recruiter.settings.notificationsPage.no'),
  },
  {
    label: t('recruiter.settings.notificationsPage.newNoteOrRating'),
    model: 'candidateNotesRating',
    value: settings.value.candidateNotesRating
      ? t('recruiter.settings.notificationsPage.yes')
      : t('recruiter.settings.notificationsPage.no'),
  },
  {
    label: t('recruiter.settings.notificationsPage.termsChange'),
    model: 'metruTerms',
    value: settings.value.metruTerms
      ? t('recruiter.settings.notificationsPage.yes')
      : t('recruiter.settings.notificationsPage.no'),
  },
])
</script>

<template>
  <BaseSection :title="$t('recruiter.settings.notificationsPage.emailAlerts')" class="mt-6" border>
    <template #icons>
      <BaseIcon class="prime cursor-pointer prime-pencil" @click="toggleEdit" />
    </template>
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 4" :key="i" class="flex items-center justify-between">
        <div class="h-4 w-1/2 animate-pulse rounded bg-gray-200"></div>
        <div class="h-4 w-8 animate-pulse rounded bg-gray-200"></div>
      </div>
    </div>
    <div v-else-if="!isEditing" class="space-y-4">
      <div v-for="setting in settingsList" :key="setting.model" class="flex items-center justify-between">
        <p class="text-base">{{ setting.label }}</p>
        <p class="font-semibold">{{ setting.value }}</p>
      </div>
    </div>
    <div v-else class="space-y-4">
      <div v-for="setting in settingsList" :key="setting.model" class="flex items-center justify-between">
        <p>{{ setting.label }}</p>
        <BaseToggleSwitch
          :model-value="settings[setting.model as keyof SettingsPayload]"
          @update:model-value="settings[setting.model as keyof SettingsPayload] = $event"
        />
      </div>
      <div class="flex justify-end gap-4 pt-4">
        <BaseButton theme="secondary" @click="cancelEdit"> {{ $t('recruiter.settings.notificationsPage.cancel') }} </BaseButton>
        <BaseButton @click="saveSettings"> {{ $t('recruiter.settings.notificationsPage.save') }} </BaseButton>
      </div>
    </div>
  </BaseSection>
</template>
