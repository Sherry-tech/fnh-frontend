<template>
  <div :class="[!isLoggedIn ? 'my-9' : '']" class="mx-auto max-w-[1080px] px-4 lg:px-0">
    <JobAdDetail :bookingId="route.params.bookingId" :companyId="route.params.companyId" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute('job-bookingId-companyId')
const { isLoggedIn } = useAuthStore()

definePageMeta({
  layout: 'candidate-layout',
})
</script>
