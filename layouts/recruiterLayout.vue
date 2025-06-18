<template>
  <div class="min-h-screen bg-surface-100">
    <Navbar />
    <div class="flex px-6 py-6 2xl:container lg:gap-6">
      <Sidebar
        :items="sidebarProps"
        :userType="userType"
        firstName="Unknown"
        lastName="user"
        profilePic="https://thispersondoesnotexist.com/"
      />
      <section class="min-h-screen w-screen overflow-x-auto">
        <NuxtPage />
      </section>
    </div>
    <Footer />
  </div>
</template>

<script setup lang="ts">
const { userType } = useAuthStore()
const sidebarProps = ref([
  {
    label: 'Business Profile',
    icon: 'prime-building',
    route: '/recruiter/dashboard',
  },
  {
    label: 'Job Management',
    icon: 'prime-list-check',
    route: '/recruiter/jobManagement',
  },
  {
    label: 'Recruiting Search',
    icon: 'prime-search',
    route: '/recruiter/recruitingSearch/search',
  },
  {
    label: 'Inbox',
    icon: 'prime-comments',
  },
])
</script>
