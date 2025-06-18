<template>
  <div class="flex gap-4">
    <BaseImage :src="props.image" alt="Profile" class="h-16 w-16 rounded-lg object-cover" />
    <div class="flex-1">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-lg font-semibold">{{ props.name }}</h3>
            <span class="text-gray-500">{{ formatDate(props.date) }}</span>
            <BaseRating v-if="!isEditing" :model-value="props.rating" :readonly="!isEditing" :stars="5" />
          </div>
          <p class="text-gray-600">{{ props.note }}</p>
        </div>
        <div class="flex items-start gap-2">
          <div class="flex items-center gap-1">
            <i v-if="!isEditing" class="pi pi-pencil cursor-pointer" @click="startEditing" />
            <i v-if="!isEditing" class="pi pi-trash cursor-pointer hover:text-red-500" />
          </div>
        </div>
      </div>

      <!-- Edit Mode -->
      <div v-if="isEditing" class="mt-4">
        <BaseTextarea
          v-model="editedNote"
          name="rating-note"
          :placeholder="$t('candidateManagement.addNote')"
          class="mb-2 w-full"
          rows="4"
        />
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">{{ $t('candidateManagement.ratings') }}</span>
            <BaseRating :model-value="editedRating" :readonly="!isEditing" :stars="5" />
          </div>
          <div>
            <BaseButton class="mr-2" :label="$t('global.general.cancel')" @click="cancelEditing" />
            <BaseButton severity="secondary" :label="$t('global.general.save')" @click="saveEditing" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  rating: number
  note: string
  date: string
  image: string
  name: string
}

const props = defineProps<Props>()
const emit = defineEmits(['update'])

const isEditing = ref(false)
const editedNote = ref(props.note)
const editedRating = ref(props.rating)

const startEditing = () => {
  isEditing.value = true
  editedNote.value = props.note
  editedRating.value = props.rating
}

const cancelEditing = () => {
  isEditing.value = false
  editedNote.value = props.note
  editedRating.value = props.rating
}

const saveEditing = () => {
  emit('update', {
    note: editedNote.value,
    rating: editedRating.value,
  })
  isEditing.value = false
}

const formatDate = (date: string) => {
  const dateObj = new Date(date)
  return `${dateObj.getHours()}:${String(dateObj.getMinutes()).padStart(2, '0')} | ${dateObj.getDate()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}.${dateObj.getFullYear()}`
}
</script>
