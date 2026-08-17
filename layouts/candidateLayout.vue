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
const candidateStore = useCandidateStore()
const { candidateInfo, candidateDetails, isCI } = storeToRefs(candidateStore)
const { userType } = useAuthStore()
const { applyCIColor, applyDefaultColor } = useCIStyle()
const { t } = useI18n()

onBeforeMount(async () => {
  const data = await candidateStore.getDetails()
  if (data!.corporateIdentityCandidate) {
    const styleDetails = data!.corporateInfo![0].corporateIdentityStyleDetails
    if (styleDetails?.length && styleDetails[0].primaryColor1 && styleDetails[0].secondaryColor1) {
      applyCIColor({ primary: styleDetails[0].secondaryColor1, secondary: styleDetails[0].primaryColor1 })
    }
  } else {
    applyDefaultColor()
  }
})

const sidebarProps = computed(() => {
  const menu = [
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
      route: '/messages',
      icon: 'prime-comments',
    },
    {
      label: t('candidate.sidebar.closeup'),
      icon: 'ph-file-video',
      route: '/candidate/closeup/howToCloseup',
    },
  ]

  const CIMenu = [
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
      label: t('candidate.sidebar.closeup'),
      icon: 'ph-file-video',
      route: '/candidate/closeup/howToCloseup',
    },
  ]

  return isCI.value ? CIMenu : menu
})
</script>
