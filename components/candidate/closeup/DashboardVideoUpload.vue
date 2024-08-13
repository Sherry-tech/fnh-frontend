<template>
  <div class="mb-5 w-full text-right">
    <i class="pi pi-info-circle text-4xl text-[#979797]" />
  </div>

  <div class="hidden md:block">
    <div class="text-2xl font-bold">Your Close-up</div>
    <div class="mx-auto my-1 h-[5px] w-[140px] rounded-md bg-secondary-500"></div>
  </div>

  <div>
    <img
      src="@/assets/images/user/default-pic.png"
      alt="default pic"
      class="mx-auto my-10 hidden h-[150px] w-[150px] rounded-full md:block"
    />
    <CandidateCloseupVideo :page="1" videoName="Cover Letter" candidateProfilePicture="" :closeup="{}" videoLink="" />
    <CandidateCloseupVideo :page="1" videoName="CV" candidateProfilePicture="" :closeup="{}" videoLink="" />
    <CandidateCloseupVideo :page="1" videoName="Skills" candidateProfilePicture="" :closeup="{}" videoLink="" />
  </div>
  <div class="w-[150px] md:w-full">
    <BaseButton pt:root:class="w-full" size="small" class="md:mb-12"> Upgrade </BaseButton>
  </div>
  <div class="hidden w-full md:block">
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> VIDEOSCRIPT </BaseButton>
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> Buy Now </BaseButton>
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> Preview </BaseButton>
  </div>
</template>
