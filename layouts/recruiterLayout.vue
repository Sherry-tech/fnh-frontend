<template>
  <div class="h-screen">
    <LayoutNavbar />
    <div class="flex bg-surface-100 px-6 py-6 lg:gap-6">
      <SharedSidebar
        :items="sidebarProps"
        :userType="userType"
        firstName="Unknown"
        lastName="user"
        profilePic="https://thispersondoesnotexist.com/"
      />
      <section class="min-h-screen w-screen xl:container">
        <NuxtPage />
      </section>
    </div>
    <LayoutFooter />
  </div>
</template>

<script setup lang="ts">
const { userType } = useAuthStore()
const sidebarProps = ref([
  {
    label: 'Business Profile',
    icon: 'pi pi-building',
    route: '/recruiter/dashboard',
  },
  {
    label: 'Job Management',
    icon: 'pi pi-list-check',
    route: '/',
  },
  {
    label: 'Recruiting Search',
    icon: 'pi pi-search',
  },
  {
    label: 'Inbox',
    icon: 'pi pi-comments',
  },
])
</script>
