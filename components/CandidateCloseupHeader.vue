<template>
  <BaseCard class="mb-6">
    <template #content>
      <div class="flex items-center justify-between">
        <div class="flex flex-wrap items-center gap-4">
          <div class="mr-4 flex items-center justify-center text-xl font-semibold md:text-2xl">
            <BaseIcon class="mr-2 text-xl prime-eye md:text-2xl" />
            <span class="text-4xl">{{ closeupCount }}</span>
          </div>
          <div class="flex items-center justify-center text-xl font-semibold md:text-2xl">
            <BaseIcon class="mr-2 text-xl prime-clock md:text-2xl" />
            <span class="text-4xl">{{ totalWatchTime }}</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <div class="text-[14px] md:text-2xl">Connect my profile</div>
          <BaseToggleSwitch size="small" :modelValue="candidateDetails?.closeUpConnected" @update="handleConnect" />
        </div>

        <div class="hidden flex-wrap items-center gap-4 md:flex">
          <BaseButton severity="secondary" class="leading-none" :disabled="!isCUContentAvailable || !isPurchased"
            >Copy Link</BaseButton
          >
          <BaseButton
            :loading="downloading"
            :disabled="isDownloadDisabled"
            class="leading-none"
            label="Download PDF"
            @click="downloadPDF"
          />
        </div>
      </div>
    </template>
  </BaseCard>

  <BaseCard class="mb-6 md:hidden">
    <template #content>
      <div class="my-5 flex items-center justify-center gap-9">
        <img
          :src="candidateDetails?.cProfilePic || '@/assets/images/user/default-pic.png'"
          alt="default pic"
          class="h-44 w-44 rounded-full"
        />

        <div class="flex flex-col gap-3">
          <BaseButton severity="secondary" class="leading-none" :disabled="!isCUContentAvailable || !isPurchased"
            >Copy Link</BaseButton
          >
          <BaseButton
            :loading="downloading"
            :disabled="isDownloadDisabled"
            class="leading-none"
            label="Download PDF"
            @click="downloadPDF"
          />
        </div>
      </div>
    </template>
  </BaseCard>
  <CandidateCloseupPdfDownload ref="pdf" @pdf-generated="toggleDownloading(false)" />
</template>

<script setup lang="ts">
import CandidateCloseupPdfDownload from '@/components/CandidateCloseupPdfDownload.vue'
import { useCloseupStore } from '~/stores/closeupStore'
const candidateStore = useCandidateStore()
const closeupStore = useCloseupStore()
const { closeupCount, closeupDetails, candidateDetails } = storeToRefs(candidateStore)
const { totalWatchTime } = storeToRefs(closeupStore)
const pdf = ref<InstanceType<typeof CandidateCloseupPdfDownload>>()

const [_connecting, toggleConnecting] = useToggle()
const [downloading, toggleDownloading] = useToggle()
const emit = defineEmits(['handleChange'])

const isCUContentAvailable = computed(() => {
  if (!closeupDetails.value) return false
  return (
    !!closeupDetails.value.metruPDF &&
    (!!closeupDetails.value.metruVideoCoverLetter ||
      !!closeupDetails.value.metruVideoSkills ||
      !!closeupDetails.value.metruVideoCV)
  )
})

const downloadPDF = () => {
  toggleDownloading(true)
  pdf.value?.downloadPDF()
}

const isDownloadDisabled = computed(() => {
  return (
    !closeupDetails.value?.metruPDF ||
    !closeupDetails.value.closeUpEnrollType ||
    closeupDetails.value.closeUpEnrollType === 'Free'
  )
})

const _url = computed(() => {
  return `${window.location.origin}/closeup/${candidateDetails.value!._id!}`
})

const isPurchased = computed(() => {
  if (!closeupDetails.value) return false
  return closeupDetails.value.closeUpEnrollType || closeupDetails.value.closeUpEnrollType !== 'Free'
})

const handleConnect = async (val: boolean) => {
  try {
    if (!candidateDetails.value) return
    toggleConnecting(true)
    await candidateStore.updateProfile({
      careerStage: candidateDetails.value.careerStage,
      closeUpConnected: val,
    })
    toggleConnecting(false)
    emit('handleChange')
  } catch (e) {
    console.error(e)
  }
}
</script>
