<template>
  <BaseCard class="mb-6">
    <template #content>
      <BaseHeading v-if="isEditingFalse" :text="$t('candidate.settings.account')" class="mb-2" />
      <template v-if="loadingCandidateInfo">
        <BaseSkeleton v-for="i in 3" :key="i" class="mb-4 min-h-8" />
      </template>

      <template v-if="!loadingCandidateInfo && isEditingFalse">
        <div class="mb-2 mt-8 flex flex-col items-center justify-between sm:flex-row">
          <span class="font-semibold">{{ $t('candidate.settings.name') }}</span>
          <span>{{ candidateInfo?.firstName }} {{ candidateInfo?.lastName }}</span>
          <BaseButton class="self-end sm:self-auto" @click="account.nameEdit = true">{{
            $t('candidate.settings.edit')
          }}</BaseButton>
        </div>

        <div class="mb-2 flex flex-col items-center justify-between sm:flex-row">
          <span class="font-semibold">{{ $t('candidate.settings.Email') }}</span>
          <span>{{ candidateInfo?.email }}</span>
          <BaseButton class="self-end sm:self-auto" @click="account.emailEdit = true">{{
            $t('candidate.settings.edit')
          }}</BaseButton>
        </div>

        <div class="mb-2 flex flex-col items-center justify-between sm:flex-row">
          <span class="font-semibold">{{ $t('candidate.settings.Password') }}</span>
          <span class="text-4xl">........</span>
          <BaseButton class="self-end sm:self-auto" @click="account.passwordEdit = true">{{
            $t('candidate.settings.edit')
          }}</BaseButton>
        </div>
      </template>

      <CandidateSettingsEmailEdit v-if="account.emailEdit" :email="candidateInfo?.email" @toggle-edit="toggleEdit" />
      <CandidateSettingsNameEdit
        v-if="account.nameEdit"
        :firstName="candidateInfo?.firstName"
        :lastName="candidateInfo?.lastName"
        @toggle-edit="toggleEdit"
      />
      <CandidateSettingsPasswordEdit v-if="account.passwordEdit" @toggle-edit="toggleEdit" />
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
type AccountEdit = {
  nameEdit: boolean
  emailEdit: boolean
  passwordEdit: boolean
}

const candidateStore = useCandidateStore()
const { candidateInfo, loadingCandidateInfo } = storeToRefs(candidateStore)

onMounted(async () => {
  await candidateStore.getInfo()
})

const isEditingFalse = computed(() => {
  return !account.value.emailEdit && !account.value.nameEdit && !account.value.passwordEdit
})

const account = ref<AccountEdit>({
  nameEdit: false,
  emailEdit: false,
  passwordEdit: false,
})

const toggleEdit = (key: 'nameEdit' | 'emailEdit' | 'passwordEdit') => {
  account.value[key] = !account.value[key]
}
</script>
