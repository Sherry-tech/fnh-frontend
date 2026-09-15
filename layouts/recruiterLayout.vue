<template>
  <div class="min-h-screen bg-surface-100">
    <Navbar />
    <div class="flex px-6 py-6 2xl:container lg:gap-6">
      <Sidebar
        :items="menuItems"
        :userType="userType"
        :firstName="recruiterInfo?.firstName || 'unknown'"
        :lastName="recruiterInfo?.lastName || 'user'"
        :profilePic="recruiterInfo?.profilePic || '/images/default-pic.png'"
      />
      <!-- `w-full min-w-0`, not `w-screen`: 100vw inside the `px-6` row overflowed
           the viewport, so every page scrolled sideways on phones. -->
      <section class="min-h-screen w-full min-w-0 overflow-x-auto">
        <NuxtPage />
      </section>
    </div>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import { isAxiosError } from 'axios'

const { userType } = useAuthStore()
const recStore = useRecruiterStore()
const route = useRoute()
const authStore = useAuthStore()
const { recruiterInfo, isCI } = storeToRefs(recStore)
const pfStrore = usePFStore()
let intervalId: NodeJS.Timeout
const { applyCIColor, applyDefaultColor } = useCIStyle()

onBeforeMount(async () => {
  let recInfo: Awaited<ReturnType<typeof recStore.getInfo>>
  try {
    recInfo = await recStore.getInfo()
  } catch (e) {
    // Recruiter info answers an expired/unknown token with 404 (not 401), which the axios 401 handler can't see
    if (isAxiosError(e) && [401, 404].includes(e.response?.status ?? 0)) return authStore.forceLogout()
    throw e
  }
  const styleDetails = recInfo?.corporateInfo.corporateIdentityStyleDetails
  if (styleDetails?.length && styleDetails[0].primaryColor1 && styleDetails[0].secondaryColor1) {
    applyCIColor({ primary: styleDetails[0].secondaryColor1, secondary: styleDetails[0].primaryColor1 })
  } else {
    applyDefaultColor()
  }

  if (isCI.value) {
    await authStore.getCompanyInfo(recInfo?.corporateInfo.compName || '')
  }
  if (recInfo?.corporateInfo.progressFlowEnabled && recInfo?.corporateInfo.corporateIdentityStyle) {
    await pfStrore.getActivities({ count: 200 })
    intervalId = setInterval(async () => {
      await pfStrore.getActivities({ count: 200 })
    }, 60000)
  }
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})

const sidebarProps = ref([
  {
    label: 'Business Profile',
    icon: 'prime-building',
    route: '/recruiter/businessProfile/aboutUs',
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
    route: '/messages',
    icon: 'prime-comments',
  },
  {
    label: 'Products',
    icon: 'prime-clone',
    route: '/recruiter/products',
  },
  {
    label: 'Showroom',
    icon: 'prime-database',
    route: '/recruiter/showroom',
  },
  {
    label: 'Progressflow',
    icon: 'prime-bell',
    route: '/recruiter/progressFlow',
  },
  {
    label: 'Email',
    icon: 'prime-envelope',
    route: '/recruiter/emails/list',
  },
])

const menuItems = computed(() => {
  const menu = sidebarProps.value
  const CIMenu = ['Business Profile', 'Job Management', 'Showroom', 'Progressflow', 'Email']
  const nonCIMenu = ['Business Profile', 'Recruiting Search', 'Job Management', 'Inbox', 'Products', 'Email']

  if (isCI.value) {
    return menu.filter(item => CIMenu.includes(item.label))
  } else {
    return menu.filter(item => nonCIMenu.includes(item.label))
  }
})
</script>
