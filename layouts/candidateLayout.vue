<template>
  <div class="min-h-screen bg-surface-100">
    <Navbar />
    <div class="flex px-6 py-6 2xl:container lg:gap-6">
      <Sidebar
        :items="sidebarProps"
        :userType="userType"
        :firstName="candidateInfo?.firstName"
        :lastName="candidateInfo?.lastName"
        :profilePic="candidateDetails?.cProfilePic"
      />
      <section class="min-h-screen w-screen overflow-x-auto">
        <NuxtPage />
      </section>
    </div>
    <Footer />
  </div>
</template>

<script setup lang="ts">
const { candidateInfo, candidateDetails } = storeToRefs(useCandidateStore())
const { userType } = useAuthStore()
const { t } = useI18n()

const sidebarProps = computed(() => [
  {
    label: t('candidate.sidebar.myProfile'),
    icon: 'prime-user',
    route: '/candidate/dashboard',
  },
  {
    label: t('candidate.sidebar.jobSearch'),
    icon: 'prime-search',
    route: '/jobs',
  },
  {
    label: t('candidate.sidebar.inbox'),
    icon: 'prime-comments',
  },
  {
    label: t('candidate.sidebar.closeup'),
    icon: 'ph-file-video',
    route: '/candidate/closeup/howToCloseup',
  },
])
</script>
