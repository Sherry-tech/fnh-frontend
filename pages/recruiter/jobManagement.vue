<template>
  <div v-if="recruiterInfo">
    <RecruiterJobManagement v-if="!isCI" />
    <RecruiterJobManagementCI v-else />
  </div>
</template>

<script setup lang="ts">
// const isCI = ref<boolean>(false)
const { recruiterInfo, isCI } = storeToRefs(useRecruiterStore())
</script>
