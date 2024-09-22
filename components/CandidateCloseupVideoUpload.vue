<template>
  <div class="mb-5 w-full text-right">
    <CandidateCloseupInfoVideo />
  </div>

  <div class="hidden md:block">
    <div class="text-2xl font-bold">Your Close-up</div>
    <div class="mx-auto my-1 h-[5px] w-[140px] rounded-md bg-secondary-500" />
  </div>

  <div>
    <img
      :src="candidateDetails?.cProfilePic || '@/assets/images/user/default-pic.png'"
      alt="default pic"
      class="mx-auto my-10 hidden h-[150px] w-[150px] rounded-full object-cover md:block"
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
  </div>
  <div class="w-[150px] text-center md:w-full">
    <BaseButton size="small" class="md:mb-12"> Upgrade </BaseButton>
  </div>
  <div class="hidden w-full flex-col items-center justify-center md:flex">
    <BaseButton size="small" class="mb-2"> Video Script </BaseButton>
    <BaseButton size="small" class="mb-2" @click="navigateTo('/candidate/closeupShop/closeupBasic')">
      Buy Now
    </BaseButton>
    <BaseButton size="small" class="mb-2" :disabled="!closeupDetails?.metruPDF" @click="emit('togglePreview')">
      Preview
    </BaseButton>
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
