<template>
  <div class="min-h-screen bg-surface-100">
    <LayoutNavbar />
    <div class="flex px-6 py-6 lg:gap-6 2xl:container">
      <SharedSidebar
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
    <LayoutFooter />
  </div>
</template>

<script setup lang="ts">
const { candidateInfo, candidateDetails } = storeToRefs(useCandidateStore())
const { userType } = useAuthStore()

const sidebarProps = ref([
  {
    label: 'My Profile',
    icon: 'prime-user',
    route: '/candidate/dashboard',
  },
  {
    label: 'Job Search',
    icon: 'prime-search',
    route: '/candidate/dossier',
  },
  {
    label: 'Inbox',
    icon: 'prime-comments',
  },
  {
    label: 'Close-up',
    icon: 'ph-file-video',
  },
])
</script>
