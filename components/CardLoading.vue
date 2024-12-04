<template>
  <div v-for="n in count" class="mb-3 rounded border border-surface-200 bg-white p-6">
    <div class="mb-4 flex">
      <BaseSkeleton shape="circle" size="4rem" class="mr-2"></BaseSkeleton>
      <div>
        <BaseSkeleton width="10rem" class="mb-2"></BaseSkeleton>
        <BaseSkeleton width="5rem" class="mb-2"></BaseSkeleton>
        <BaseSkeleton height=".5rem"></BaseSkeleton>
      </div>
    </div>
    <BaseSkeleton width="100%" height="80px"></BaseSkeleton>
  </div>
</template>

<script setup lang="ts">
const { count = 10 } = defineProps<{
  count?: number
}>()
</script>
