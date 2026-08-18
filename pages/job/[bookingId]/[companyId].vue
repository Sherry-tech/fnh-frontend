<template>
  <!-- Same measure as the job search, so the ad does not sprawl across a wide
       monitor once it is laid out as two columns. -->
  <div :class="[!isLoggedIn ? 'my-9' : '']" class="mx-auto w-full px-4 xl:max-w-[1200px]">
    <JobAdDetail :bookingId="route.params.bookingId" :companyId="route.params.companyId" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute('job-bookingId-companyId')
const { isLoggedIn } = useAuthStore()

// definePageMeta({
//   layout: 'candidate-layout',
// })
</script>
