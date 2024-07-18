<template>
  <BaseCard class="mb-6">
    <template #content>
      <div v-auto-animate>
        <BaseHeading v-if="!isEditing" :text="$t('candidate.settings.account')" class="mb-2" />

        <div class="my-4">
          <template v-if="loadingCandidateInfo">
            <BaseSkeleton v-for="i in 3" :key="i" class="mb-4 min-h-10" />
          </template>

          <template v-if="!loadingCandidateInfo && !isEditing">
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
              :email="candidateInfo?.email"
              :firstName="candidateInfo?.firstName"
              :lastName="candidateInfo?.lastName"
              @toggle-edit="toggleEdit"
            />
          </template>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import { CandidateSettingsEmailEdit, CandidateSettingsNameEdit, CandidateSettingsPasswordEdit } from '#components'

const { t } = useI18n()

const candidateStore = useCandidateStore()
const { candidateInfo, loadingCandidateInfo } = storeToRefs(candidateStore)

onMounted(async () => {
  await candidateStore.getInfo()
})

const accountDetails = computed(() => [
  {
    title: t('candidate.settings.name'),
    value: `${candidateInfo.value?.firstName} ${candidateInfo.value?.lastName}`,
    action: () => (isEditing.value = CandidateSettingsNameEdit),
  },
  {
    title: t('candidate.settings.Email'),
    value: candidateInfo.value?.email,
    action: () => (isEditing.value = CandidateSettingsEmailEdit),
  },
  {
    title: t('candidate.settings.Password'),
    value: '********',
    action: () => (isEditing.value = CandidateSettingsPasswordEdit),
  },
])

const isEditing = ref<Component>()

const toggleEdit = () => {
  isEditing.value = undefined
}
</script>
