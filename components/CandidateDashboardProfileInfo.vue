<template>
  <BaseSection>
    <div class="flex flex-col gap-6 lg:flex-row">
      <BaseSkeleton v-if="isLoading" class="mx-auto min-h-72 min-w-72 max-w-72" />
      <ProfileVideoPlayer
        v-else
        :poster="candidateDetails?.cProfilePic"
        :src="candidateDetails?.cProfileVideo"
        class="mx-auto aspect-square max-w-72"
      />
      <div class="w-full">
        <BaseSkeleton v-if="isLoading" class="min-h-72 w-full" />
        <div v-else class="relative">
          <div v-if="isEditable" class="absolute right-0">
            <BaseIcon
              class="prime-share-alt mr-2 cursor-pointer text-2xl"
              @click="toggleVisible(true)"
            />
            <NuxtLink external target="_blank" to="/candidate/dossier">
              <i name="" class="iconify prime-print mr-2 cursor-pointer text-2xl" />
            </NuxtLink>
            <BaseIcon class="prime-pencil cursor-pointer text-2xl" @click="edit" />
          </div>
          <h1 class="mb-2 text-left text-3xl">
            {{ candidateDetails?.userFirstName }} {{ candidateDetails?.userLastName }}
          </h1>
          <h1 class="text-left text-xl text-surface-500">
            {{ candidateDetails?.preferdTypeOfHiring }} - {{ candidateDetails?.careerStage?.split(' ')[0] }}
          </h1>
          <BaseDivider class="before:border-primary-500" />
          <div class="flex flex-col md:flex-row">
            <div class="w-full md:w-1/2">
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify prime-home mr-2" /> {{ candidateDetails?.cAddress || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify prime-envelope mr-2" />{{
                  candidateDetails?.userEmail || candidateDetails?.canInfo[0].email
                }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify prime-phone mr-2" />{{ candidateDetails?.cTelephone || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify prime-calendar mr-2" />
                {{
                  candidateDetails?.candidateDOB ? $dayjs(candidateDetails?.candidateDOB).format('YYYY-MM-DD') : '---'
                }}
              </h1>
            </div>
            <div class="w-full md:w-1/2">
              <template v-if="isProfessional">
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify prime-briefcase mr-2" /> {{ candidateDetails?.profession || '---' }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify prime-building mr-2" /> {{ candidateDetails?.company || '---' }}
                </h1>
              </template>
              <template v-else>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify prime-graduation-cap mr-2" />
                  {{ candidateDetails?.interCourseofStudies || '---' }}
                </h1>
                <h1 class="mb-3 flex items-center text-surface-500">
                  <i class="iconify prime-building-columns mr-2" /> {{ candidateDetails?.universityName || '---' }}
                </h1>
              </template>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify ph-certificate mr-2" /> {{ candidateDetails?.interHigestGraduation || '---' }}
              </h1>
              <h1 class="mb-3 flex items-center text-surface-500">
                <i class="iconify prime-flag mr-2" /> {{ candidateDetails?.candidateNationality || '---' }}
              </h1>
            </div>
          </div>
        </div>
      </div>
    </div>
    <BaseDialog v-model:visible="visible" :header="$t('Share')" class="w-screen max-w-[700px] md:w-3/5">
      <div class="text-center md:text-left">
        <div class="mb-4">
          <p class="mb-2 text-lg font-semibold text-surface-700">
            {{ $t('This is your public profile link which can be shared with anyone') }}
          </p>
          <div class="flex flex-col items-center gap-4 md:flex-row">
            <NuxtLink
              class="text-wrap break-all text-base text-secondary-500"
              external
              target="_blank"
              :to="publicUrl"
              >{{ publicUrl }}</NuxtLink
            >
            <BaseButton
              :icon="copied ? 'iconify prime-check' : 'iconify prime-copy'"
              :label="$t(copied ? 'Copied' : 'Copy')"
              severity="secondary"
              @click="copy(publicUrl)"
            />
          </div>
        </div>

        <div>
          <p class="mb-2 text-lg font-semibold text-surface-700">
            {{ $t('Allow my profile to be publicly accessible?') }}
          </p>
          <BaseToggleSwitch v-model="sharingEnabled" />
        </div>
      </div>
      <template #footer>
        <BaseButton class="w-28" :label="$t('Cancel')" @click="toggleVisible(false)" />
        <BaseButton class="w-28" :label="$t('Save')" severity="secondary" @click="handleSave" />
      </template>
    </BaseDialog>
  </BaseSection>
</template>
<script setup lang="ts">
const { candidateDetails, isLoading } = storeToRefs(useCandidateStore())
const { updateProfile } = useCandidateStore()

defineProps<{
  isEditable: boolean
}>()

const isProfessional = computed(() => {
  return ['Professional experienced', 'Professional Experienced', 'Expert', 'Job Starter'].includes(
    candidateDetails?.value?.careerStage || '',
  )
})

const sharingEnabled = ref<boolean | undefined>(false)
const [visible, toggleVisible] = useToggle()

const publicUrl = computed(
  () => `${window.location.origin}/candidate/profile/${candidateDetails.value?.canInfo[0]?._id?.$oid}`,
)
const { copy, copied } = useClipboard({ source: publicUrl, legacy: true })

const handleSave = async () => {
  if (!candidateDetails.value) return
  await updateProfile({
    careerStage: candidateDetails.value?.careerStage,
    profileSharing: sharingEnabled.value,
    profession: candidateDetails.value?.profession,
    company: candidateDetails.value?.company,
    interCourseofStudies: candidateDetails.value?.interCourseofStudies,
    universityName: candidateDetails.value?.universityName,
    interHigestGraduation: candidateDetails.value?.interHigestGraduation,
    preferdTypeOfHiring: candidateDetails.value?.preferdTypeOfHiring,
    candidateDOB: candidateDetails.value?.candidateDOB,
    cAddress: candidateDetails.value?.cAddress,
    cTelephone: candidateDetails.value?.cTelephone,
    candidateNationality: candidateDetails.value?.candidateNationality,
  })
  toggleVisible(false)
}

watch(candidateDetails, () => (sharingEnabled.value = candidateDetails.value?.profileSharing))

const emit = defineEmits<{
  edit: [value: boolean]
}>()

const edit = () => {
  emit('edit', true)
}
</script>
