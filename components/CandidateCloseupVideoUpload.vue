<template>
  <div class="mb-5 w-full text-right">
    <CandidateCloseupInfoVideo video-name="close-up-info" />
  </div>

  <div class="hidden md:block">
    <h1 class="text-2xl font-bold">
      Your Close-up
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
      @change="change"
    />
    <CandidateCloseupVideo
      :page="closeupDetails?.metruVideoCVPage || 2"
      videoName="CV"
      :candidateProfilePicture="candidateDetails?.cProfilePic"
      :videoLink="closeupDetails?.metruVideoCV || ''"
      @change="change"
    />
    <CandidateCloseupVideo
      :page="closeupDetails?.metruVideoSkillsPage || 3"
      videoName="Skills"
      :candidateProfilePicture="candidateDetails?.cProfilePic"
      :videoLink="closeupDetails?.metruVideoSkills || ''"
      @change="change"
    />
    <div class="text-center">
      <BaseButton
        class="w-full leading-none md:mb-12"
        :disabled="candidateDetails?.closeUpEnrollType !== 'Premium'"
        v-tooltip.bottom="candidateDetails?.closeUpEnrollType !== 'Premium' ? $t('CU.upgradeDisabled') : undefined"
      >
        Upgrade
      </BaseButton>
    </div>
    <div class="hidden flex-col items-center justify-center md:flex">
      <NuxtLink :to="'/candidate/closeup/teleprompter'" class="w-full">
        <BaseButton size="small" severity="secondary" class="mb-2 w-full uppercase"> Video Script </BaseButton>
      </NuxtLink>

      <NuxtLink :to="'/candidate/closeupShop/closeupBasic'" class="w-full">
        <BaseButton
          class="mb-2 w-full leading-none"
          :disabled="!!candidateDetails?.closeUpEnrollType && candidateDetails?.closeUpEnrollType !== 'Free'"
        >
          BUY NOW
        </BaseButton>
      </NuxtLink>
      <BaseButton
        severity="secondary"
        class="mb-2 w-full leading-none"
        :disabled="!closeupDetails?.metruPDF"
        @click="emit('togglePreview')"
      >
        Preview
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const candidateStore = useCandidateStore()
const { candidateDetails, closeupDetails } = storeToRefs(candidateStore)
const emit = defineEmits(['handleChange', 'togglePreview'])

const change = () => {
  emit('handleChange')
}
</script>
