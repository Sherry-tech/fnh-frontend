<template>
  <div class="mb-5 w-full text-right">
    <CandidateCloseupInfoVideo video-name="close-up-info" />
  </div>

  <div class="hidden md:block">
    <h1 class="text-2xl font-bold">
      {{ $t('CU.yourCloseUp') }}
      <span class="mt-2 block h-[5px] rounded-md bg-secondary-500" />
    </h1>
  </div>

  <div class="max-w-72 md:w-full">
    <img
      :src="candidateDetails?.cProfilePic || '/images/default-pic.png'"
      alt="default pic"
      class="mx-auto my-10 hidden h-44 w-44 rounded-full object-cover md:block"
    />
    <CandidateCloseupVideo
      :page="closeupDetails?.metruVideoCoverLetterPage || 1"
      videoName="CoverLetter"
      :candidateProfilePicture="candidateDetails?.cProfilePic"
      :videoLink="closeupDetails?.metruVideoCoverLetter || ''"
      :upgrading="isUpgrading"
      @change="change"
    />
    <CandidateCloseupVideo
      :page="closeupDetails?.metruVideoCVPage || 2"
      videoName="CV"
      :candidateProfilePicture="candidateDetails?.cProfilePic"
      :videoLink="closeupDetails?.metruVideoCV || ''"
      :upgrading="isUpgrading"
      @change="change"
    />
    <CandidateCloseupVideo
      :page="closeupDetails?.metruVideoSkillsPage || 3"
      videoName="Skills"
      :candidateProfilePicture="candidateDetails?.cProfilePic"
      :videoLink="closeupDetails?.metruVideoSkills || ''"
      :upgrading="isUpgrading"
      @change="change"
    />
    <div class="text-center">
      <BaseButton
        class="w-full leading-none md:mb-12"
        :disabled="!enableUpgrade || upgradeInProgress"
        v-tooltip.bottom="upgradeTooltip"
        @click="handleUpgrade"
      >
        <span>{{ $t('CU.upgrade') }}</span>
        <i v-if="upgradeInProgress" class="pi pi-spin pi-spinner ml-2" />
      </BaseButton>
    </div>
    <div class="hidden flex-col items-center justify-center md:flex">
      <NuxtLink :to="'/candidate/closeup/teleprompter'" class="w-full">
        <BaseButton size="small" severity="secondary" class="mb-2 w-full uppercase">
          {{ $t('candidate.closeup.videoScript') }}
        </BaseButton>
      </NuxtLink>

      <NuxtLink :to="'/candidate/closeupShop/closeupBasic'" class="w-full">
        <BaseButton
          class="mb-2 w-full leading-none"
          :disabled="!!candidateDetails?.closeUpEnrollType && candidateDetails?.closeUpEnrollType !== 'Free'"
        >
          {{ $t('CU.buyNow') }}
        </BaseButton>
      </NuxtLink>
      <BaseButton
        severity="secondary"
        class="mb-2 w-full leading-none"
        :disabled="!closeupDetails?.metruPDF"
        @click="emit('togglePreview')"
      >
        {{ $t('CU.preview') }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const candidateStore = useCandidateStore()
const { candidateDetails, closeupDetails } = storeToRefs(candidateStore)
const closeupStore = useCloseupStore()
const auth = useAuthStore()
const { confirm } = useConfirm()
const { showSuccess } = useMetruToast()
const { t } = useI18n()

const emit = defineEmits(['handleChange', 'togglePreview'])
const upgradeInProgress = ref(false)

const enableUpgrade = computed(() => {
  return (
    candidateDetails.value?.closeUpEnrollType === 'Premium' &&
    !closeupDetails.value?.upgradeDone &&
    !closeupDetails.value?.upgradeCount &&
    !!(
      closeupDetails.value?.metruVideoCoverLetter ||
      closeupDetails.value?.metruVideoCV ||
      closeupDetails.value?.metruVideoSkills
    )
  )
})

const isUpgrading = computed(() => {
  return !closeupDetails.value?.upgradeDone && closeupDetails.value?.upgradeCount === 1
})

const upgradeTooltip = computed(() => {
  if (candidateDetails.value?.closeUpEnrollType !== 'Premium') return t('CU.upgradeDisabled')
  if (closeupDetails.value?.upgradeCount === 1 || closeupDetails.value?.upgradeDone) return t('CU.upgradeLimit2')
  return undefined
})

const handleUpgrade = async () => {
  const response = await confirm({
    title: t('CU.upgradeNow'),
    message: t('CU.upgradeLimit'),
    acceptBtnLabel: t('CU.yesDoIt'),
    rejectBtnLabel: t('CU.notYet'),
  })
  if (response.rejected) return
  try {
    upgradeInProgress.value = true
    await closeupStore.upgradeCloseup({
      upgradeCount: (closeupDetails.value?.upgradeCount ?? 0) + 1,
      candidateEmail: auth.userEmail,
    })
    showSuccess({ message: t('CU.upgradeSuccess') })
    emit('handleChange')
  } finally {
    upgradeInProgress.value = false
  }
}

const change = () => {
  emit('handleChange')
}
</script>
