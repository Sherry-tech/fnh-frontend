<template>
  <div v-if="recruiterInfo">
    <RecruiterJobManagement v-if="!isCI" />
    <RecruiterJobManagementCI v-else />
  </div>
</template>

<script setup lang="ts">
const isCI = ref<boolean>(false)
const { recruiterInfo } = storeToRefs(useRecruiterStore())

onBeforeMount(() => {
  if (recruiterInfo.value) {
    isCI.value = recruiterInfo.value.corporateInfo.corporateIdentityStyle
  }
})

watch(recruiterInfo, newVal => {
  if (newVal) isCI.value = newVal.corporateInfo.corporateIdentityStyle
})
</script>
