<template>
  <BaseCard class="mb-6">
    <template #content>
      <div v-auto-animate>
        <BaseHeading v-if="!isEditing" :text="$t('candidate.settings.account')" />

        <div>
          <template v-if="isLoading">
            <BaseSkeleton v-for="i in 3" :key="i" class="mb-4 min-h-10" />
          </template>

          <template v-if="!isLoading && !isEditing">
            <div
              v-for="(item, index) in accountDetails"
              :key="index"
              class="mb-2 grid grid-cols-1 items-center sm:grid-cols-3"
            >
              <span class="font-semibold">{{ item.title }}</span>
              <span>{{ item.value }}</span>
              <BaseButton class="justify-self-end" @click="item.action">{{ $t('candidate.settings.edit') }}</BaseButton>
            </div>
          </template>

          <template v-else>
            <component
              :is="isEditing"
              :email="recruiterInfo?.email"
              :isCandidate="false"
              :firstName="recruiterInfo?.firstName"
              :lastName="recruiterInfo?.lastName"
              @toggle-edit="toggleEdit"
            />
          </template>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import SettingsEmailEdit from '~/components/RecruiterSettingsEmailEdit.vue'
import SettingsNameEdit from '~/components/RecruiterSettingsNameEdit.vue'
import SettingsPasswordEdit from '~/components/RecruiterSettingsPasswordEdit.vue'
import SettingsProfilePictureUpload from '~/components/RecruiterProfilePicUpload.vue'

const { t } = useI18n()

const recruiterStore = useRecruiterStore()
const { recruiterInfo, isLoading } = storeToRefs(recruiterStore)

onMounted(async () => {
  await recruiterStore.getInfo()
})

const accountDetails = computed(() => [
  {
    title: t('recruiter.settings.name'),
    value: `${recruiterInfo.value?.firstName} ${recruiterInfo.value?.lastName}`,
    action: () => (isEditing.value = SettingsNameEdit),
  },
  {
    title: t('recruiter.settings.Email'),
    value: recruiterInfo.value?.email,
    action: () => (isEditing.value = SettingsEmailEdit),
  },
  {
    title: t('recruiter.settings.Password'),
    value: '********',
    action: () => (isEditing.value = SettingsPasswordEdit),
  },
])

const isEditing = ref<Component>()

const toggleEdit = () => {
  isEditing.value = undefined
}
</script>
