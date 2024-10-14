<template>
  <JobAdPreview :bookingId="route.params.bookingId" :companyId="route.params.companyId" />
</template>

<script setup lang="ts">
const route = useRoute('job-bookingId-companyId')

definePageMeta({
  layout: 'candidate-layout',
})

onMounted(() => {
  console.log('ID', route.params.bookingId)
  console.log('company', route.params.companyId)
})
</script>
