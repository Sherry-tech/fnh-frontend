<template>
  <div class="flex items-end justify-end">
    <BaseToggleSwitch v-model="isCI" />
  </div>
  <RecruiterJobManagement v-if="!isCI" />
  <RecruiterJobManagementCI v-else />
</template>

<script setup lang="ts">
const isCI = ref<boolean>(false)
</script>
