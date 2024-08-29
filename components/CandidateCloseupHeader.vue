<template>
  <BaseCard class="mb-4" pt:body:class="p-[15px] block">
    <template #content>
      <div class="flex items-center justify-between">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center justify-center text-xl font-semibold md:text-2xl">
            <i class="iconify prime-eye text-xl md:text-2xl" />
            {{ closeupCount }}
          </div>
          <div class="flex items-center justify-center text-xl font-semibold md:text-2xl">
            <i class="iconify prime-clock text-xl md:text-2xl" />
            {{ totalWatchTime }}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <div class="text-[14px] md:text-2xl">Connect my profile</div>
          <BaseToggleSwitch
            size="small"
            :modelValue="candidateDetails?.closeUpConnected"
            @update:modelValue="handleConnect"
          />
        </div>

        <div class="hidden flex-wrap items-center gap-4 md:flex">
          <BaseButton
            class="border-secondary-500 bg-secondary-500 hover:bg-secondary-600"
            size="small"
            :disabled="!isCUContentAvailable || !isPurchased"
            >Copy Link</BaseButton
          >
          <BaseButton disabled size="small">Download PDF</BaseButton>
        </div>
      </div>
    </template>
  </BaseCard>
  <div class="my-5 flex items-center justify-center gap-9 md:hidden">
    <img src="@/assets/images/user/default-pic.png" alt="default pic" class="h-[150px] w-[150px] rounded-full" />

    <div class="flex flex-col gap-3">
      <BaseButton
        class="border-secondary-500 bg-secondary-500 hover:bg-secondary-600"
        size="small"
        :disabled="!isCUContentAvailable || !isPurchased"
        >Copy Link</BaseButton
      >
      <BaseButton size="small">Download PDF</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const candidateStore = useCandidateStore()
const { closeupCount, closeupDetails, candidateDetails } = storeToRefs(candidateStore)
const closeupStore = useCloseupStore()
const { totalWatchTime } = storeToRefs(closeupStore)
const connectingCU = ref<boolean>(false)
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

const url = computed(() => {
  return `${window.location.origin}/closeup/${candidateDetails.value!._id!}`
})

console.log('isCUContentAvailable: ', isCUContentAvailable.value)

const isPurchased = computed(() => {
  if (!closeupDetails.value) return false
  return closeupDetails.value.closeUpEnrollType || closeupDetails.value.closeUpEnrollType !== 'Free'
})
console.log('isPurchased: ', isPurchased.value)

const handleConnect = async (val: boolean) => {
  console.log('val: ', val)
  try {
    connectingCU.value = true
    await candidateStore.updateProfile({
      careerStage: candidateDetails.value?.careerStage!,
      closeUpConnected: val,
    })
    connectingCU.value = false
    emit('handleChange')
  } catch (e) {
    console.log('e: ', e)
  }
}
</script>
