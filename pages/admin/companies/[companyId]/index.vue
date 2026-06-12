<template>
  <div />
</template>

<script setup lang="ts">
const route = useRoute()
// /admin/companies/:id always lands on the company users tab (parity with v1)
await navigateTo(`/admin/companies/${route.params.companyId}/users`, { replace: true })
</script>
