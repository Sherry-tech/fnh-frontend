<template>
  <div class="mb-3 flex gap-4 px-6">
    <BaseImage :src="props.image" alt="Profile" class="h-16 w-16 rounded-lg object-cover" />
    <div class="flex-1">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-lg font-semibold">{{ props.name }}</h3>
            <span class="text-gray-500">{{ formatDate(props.date) }}</span>
            <BaseRating
              v-if="!isEditing && props.rating > 0"
              :model-value="props.rating"
              :readonly="!isEditing"
              :stars="5"
            />
          </div>
          <p v-if="!isEditing" class="text-gray-600">{{ props.note }}</p>
        </div>
        <div class="flex items-start gap-2">
          <div class="flex items-center gap-1">
            <i v-if="!isEditing && edit" class="pi pi-pencil cursor-pointer" @click="startEditing" />
            <i v-if="!isEditing" class="pi pi-trash cursor-pointer hover:text-red-500" @click="handleDelete" />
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
            <BaseRating v-model="editedRating" :stars="5" />
          </div>
          <div>
            <BaseButton size="small" class="mr-2" :label="$t('global.general.cancel')" @click="cancelEditing" />
            <BaseButton
              size="small"
              severity="secondary"
              :disabled="!editedNote.trim()"
              :label="$t('global.general.update')"
              @click="saveEditing"
            />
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
  id: string
  bookingId: string
  edit: boolean
  candidateEmail: string
}

const props = defineProps<Props>()
const emit = defineEmits(['update'])
const { deleteComment, updateComment } = useCandidateManagementStore()
const isEditing = ref(false)
const { t } = useI18n()
const { showSuccess } = useMetruToast()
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

const saveEditing = async () => {
  // Mirrors the add form: the note text is required, the rating is not.
  if (!editedNote.value.trim()) return
  try {
    await updateComment({
      bookingId: props.bookingId,
      commentId: props.id,
      candidateEmail: props.candidateEmail,
      rating: editedRating.value,
      comments: editedNote.value,
    })
  } catch (e) {
    console.error(e)
  }
  // emit('update', {
  //   note: editedNote.value,
  //   rating: editedRating.value,
  // })
  isEditing.value = false
}

const handleDelete = async () => {
  try {
    await deleteComment({ bookingId: props.bookingId, commentId: props.id, candidateEmail: props.candidateEmail })
    showSuccess({ message: t('candidateManagement.noteDeleted') })
  } catch (e) {
    console.error(e)
  }
}

const formatDate = (date: string) => {
  const dateObj = new Date(date)
  return `${dateObj.getHours()}:${String(dateObj.getMinutes()).padStart(2, '0')} | ${dateObj.getDate()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}.${dateObj.getFullYear()}`
}
</script>
