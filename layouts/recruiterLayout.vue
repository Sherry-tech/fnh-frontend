<template>
  <div class="min-h-screen bg-surface-100">
    <Navbar />
    <div class="flex px-6 py-6 2xl:container lg:gap-6">
      <Sidebar
        :items="sidebarProps"
        :userType="userType"
        :firstName="recruiterInfo?.firstName || 'unknown'"
        :lastName="recruiterInfo?.lastName || 'user'"
        :profilePic="recruiterInfo?.profilePic || '/images/default-pic.png'"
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
const recStore = useRecruiterStore()
const { recruiterInfo } = storeToRefs(recStore)
const { applyCIColor, applyDefaultColor } = useCIStyle()

onBeforeMount(async () => {
  const recInfo = await recStore.getInfo()
  const styleDetails = recInfo?.corporateInfo.corporateIdentityStyleDetails
  if (styleDetails?.length && styleDetails[0].primaryColor1 && styleDetails[0].secondaryColor1) {
    applyCIColor({ primary: styleDetails[0].primaryColor1, secondary: styleDetails[0].secondaryColor1 })
  } else {
    applyDefaultColor()
  }
})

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
