<template>
  <div v-auto-animate>
    <CandidateDashboardProfileInfoEdit v-if="isEditing" @close="toggleEdit" />
    <CandidateDashboardProfileInfo v-else @edit="toggleEdit" :isEditable="isEditable" />
  </div>
</template>
<script setup lang="ts">
defineProps<{
  isEditable: boolean
}>()
const isEditing = ref(false)
const toggleEdit = () => {
  isEditing.value = !isEditing.value
}
</script>
