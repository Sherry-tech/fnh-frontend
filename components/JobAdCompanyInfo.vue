<template>
  <BaseAccordion
    expandIcon="pi pi-chevron-down text-secondary-500 mr-1 text-sm"
    collapseIcon="pi pi-chevron-up text-secondary-500 mr-1 text-sm"
  >
    <BaseAccordionPanel value="1">
      <BaseAccordionHeader>
        <p class="mr-1 text-sm font-medium text-secondary-500">More information</p>
      </BaseAccordionHeader>
      <BaseAccordionContent pt:content:class="border-none">
        <div class="mb-4 text-xl font-semibold">Recruiters</div>
        <div class="flex flex-wrap items-center justify-start gap-4">
          <BaseCard
            v-for="(rec, indx) in job.recruitersList"
            :key="indx.toString()"
            pt:root="drop-shadow-md max-w-[200px]"
          >
            <template #header>
              <img alt="rec-pic" class="rounded-t-lg object-cover" :src="rec.recruiterProfilePic || defaultPic" />
            </template>
            <template #title>
              <div class="flex flex-nowrap items-center justify-between">
                <div class="truncate">{{ rec.recFirstName }} {{ rec.recLastName }}</div>
                <i class="iconify text-secondary-500 prime-envelope" />
              </div>
            </template>
            <template #subtitle>
              <span class="text-gray-400">Recruiter</span>
            </template>
          </BaseCard>
        </div>

        <div class="flex justify-end lg:gap-10">
          <p class="text-secondary-500 hover:underline">
            <NuxtLink :to="`/jobs?companyName=${job.companyName}`">
              All jobs of {{ job.companyName }}
              <i class="pi pi-arrow-up-right text-sm text-secondary-500" />
            </NuxtLink>
          </p>
          <p
            v-if="!isRecruiter"
            class="text-secondary-500 hover:underline"
            :class="[job.appliedCandidateEmail.includes(userEmail!) ? 'pointer-events-none !text-gray-400' : '']"
            @click="handleApply"
          >
            {{ $t('global.candidate.sendApplication') }}
            <i class="pi pi-envelope ml-1 text-sm" />
          </p>
          <p class="ml-1 hidden text-secondary-500 hover:underline xl:block">
            <NuxtLink to="/jobs">
              Visit company profile
              <i class="pi pi-arrow-up-right ml-1 text-sm text-secondary-500" />
            </NuxtLink>
          </p>
        </div>
      </BaseAccordionContent>
    </BaseAccordionPanel>
  </BaseAccordion>
  <JobApplyDialog :isModalOpen="isModalOpen" @toggleModal="toggleModal" :job="job" />
</template>

<script setup lang="ts">
import type { JobAdDetail } from '~/ts/types/job.types'
import defaultPic from '~/assets/images/user/default-pic.png'

const { isLoggedIn, userEmail, isRecruiter } = useAuthStore()
const router = useRouter()
const isModalOpen = ref<boolean>(false)
const props = defineProps<{
  job: JobAdDetail['JobAd'][0]
}>()

const handleApply = () => {
  if (isLoggedIn) {
    isModalOpen.value = true
  } else {
    router.push('/signup/login?toJS=true')
  }
}

const toggleModal = (state: boolean) => {
  isModalOpen.value = state
}
</script>

<style scoped>
.p-accordion {
  @apply m-0 mb-2 border-none bg-transparent p-0;
}
.p-accordionpanel {
  @apply m-0 border-none bg-transparent p-0;
}
.p-accordionheader {
  @apply m-0 flex justify-end border-none bg-transparent p-0 pl-2;
}
</style>
