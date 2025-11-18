<template>
  <BaseCard class="mb-6">
    <template #content>
      <div class="mb-10 grid grid-cols-2 gap-4 md:grid-cols-3">
        <RecruiterBusinessProfileTeamCard v-for="member in team" :key="member._id.$oid" :member="member" />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
const { team } = storeToRefs(useBusinessProfileStore())
</script>
