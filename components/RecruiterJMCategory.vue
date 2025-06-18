<template>
  <div class="mb-4 flex items-center justify-between">
    <div v-if="!isEditing" class="flex items-center gap-2">
      <span class="text-lg font-semibold">{{ props.title }}</span>
      <div class="flex items-center">
        <PrimeButton
          icon="pi pi-pencil"
          severity="secondary"
          variant="text"
          size="small"
          rounded
          @click="isEditing = true"
        />
        <PrimeButton icon="pi pi-trash" severity="danger" variant="text" size="small" rounded />
      </div>
    </div>
    <div v-else class="flex items-center gap-2">
      <BaseInput v-model="editableTitle" type="text" name="category-title" class="w-64" />
      <div class="flex items-center">
        <PrimeButton icon="pi pi-check" severity="success" variant="text" size="small" rounded @click="saveEditing" />
        <PrimeButton
          icon="pi pi-times"
          severity="secondary"
          variant="text"
          size="small"
          rounded
          @click="cancelEditing"
        />
      </div>
    </div>
    <div>
      <PrimeButton icon="pi pi-plus" variant="text" size="large" raised class="text-secondary-500" rounded />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string
}>()

const isEditing = ref<boolean>(false)
const editableTitle = ref<string>(props.title)

const saveEditing = () => {
  isEditing.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  editableTitle.value = props.title
}
</script>
