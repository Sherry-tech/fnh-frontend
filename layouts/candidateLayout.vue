<template>
  <div class="h-screen">
    <LayoutNavbar />
    <div class="flex bg-surface-100 px-6 py-6 lg:gap-6">
      <SharedSidebar
        :items="sidebarProps"
        :userType="userType"
        :firstName="candidateInfo?.firstName"
        :lastName="candidateInfo?.lastName"
        :profilePic="candidateInfo?.canPic.cProfilePic"
      />
      <section class="min-h-screen w-screen xl:container">
        <NuxtPage />
      </section>
    </div>
    <LayoutFooter />
  </div>
</template>

<script setup lang="ts">
const { candidateInfo } = storeToRefs(useCandidateStore())
const { userType } = useAuthStore()

const sidebarProps = ref([
  {
    label: 'My Profile',
    icon: 'pi pi-user',
    route: '/candidate/dashboard',
  },
  {
    label: 'Job Search',
    icon: 'pi pi-search',
    route: '/candidate/dossier',
  },
  {
    label: 'Inbox',
    icon: 'pi pi-comments',
  },
  {
    label: 'Close-up',
    icon: 'pi pi-file',
    route: '/candidate/closeUp',
  },
])
</script>
