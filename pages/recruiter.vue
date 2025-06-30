<template>
  <div v-auto-animate>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  name: 'recruiter',
  layout: 'recruiter-layout',
  middleware: 'recruiter-only',
})

const { getInfo } = useRecruiterStore()
const { isPublicRoute } = useIsPublicRoute()
const { applyCIColor } = useCIStyle()

onMounted(async () => {
  if (isPublicRoute) return
  const recInfo = await getInfo()
  const styleDetails = recInfo?.corporateInfo.corporateIdentityStyleDetails
  if (styleDetails?.length && styleDetails[0].primaryColor1 && styleDetails[0].secondaryColor1) {
    applyCIColor({ primary: styleDetails[0].primaryColor1, secondary: styleDetails[0].secondaryColor1 })
  }
})
</script>
