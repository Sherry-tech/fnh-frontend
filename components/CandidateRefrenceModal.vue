<template>
  <BaseDialog :visible="visible" @update:visible="handleClose">
    <div class="w-[400px] p-6">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-xl font-semibold">Internal Reference</h2>
      </div>
      <BaseInput
        name="internalRef"
        v-model="reference"
        type="text"
        placeholder="Enter internal reference"
        class="mb-6 w-full"
      />
      <div class="flex justify-end">
        <BaseButton color="primary" @click="handleSave">Save</BaseButton>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseDialog from '~/components/base/Dialog.vue'
import BaseInput from '~/components/base/Input.vue'
import { useCandidateManagementStore } from '~/stores/candidateManagementStore'
import BaseButton from '~/components/base/Button.vue'
import useMetruToast from '~/composables/useMetruToast'

const props = defineProps<{
  email: string
  visible: boolean
  reference?: string
}>()

const emit = defineEmits(['update:visible'])

const candidateManagementStore = useCandidateManagementStore()
const reference = ref('')
const loading = ref(false)
const { showError, showSuccess } = useMetruToast()

watch(
  () => props.visible,
  newVal => {
    if (newVal) reference.value = props.reference || ''
  },
)

const handleClose = () => {
  emit('update:visible', false)
}

const handleSave = async () => {
  if (!reference.value.trim()) return
  loading.value = true
  try {
    await candidateManagementStore.addRefrence({ candidateEmail: props.email, internalReference: reference.value })
    showSuccess({ message: 'Reference saved successfully' })
    handleClose()
  } catch (error) {
    console.error('Error saving reference:', error)
    showError({ message: 'Failed to save reference. Please try again.' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
button {
  transition: background-color 0.2s ease;
}
</style>
