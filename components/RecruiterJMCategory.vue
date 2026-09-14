<template>
  <div class="mb-4 flex items-center justify-between">
    <div v-if="!isEditing" class="flex items-center gap-2">
      <span class="text-lg font-semibold">{{ savedTitle }}</span>
      <div class="flex items-center gap-1">
        <BaseIcon class="cursor-pointer prime-pencil" @click="isEditing = true" />
        <BaseIcon class="cursor-pointer prime-trash" @click="deleteCategory" />
      </div>
    </div>
    <div v-else class="flex items-center gap-2">
      <BaseInput v-model="editableTitle" type="text" name="category-title" class="w-64" />
      <div class="flex items-center gap-1">
        <BaseIcon class="cursor-pointer prime-check" @click="saveEditing" />
        <BaseIcon class="cursor-pointer prime-times" @click="cancelEditing" />
      </div>
    </div>
    <div>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import useJobManagementStore from '~/stores/jobManagementStore'
import type { Category } from '~/ts/types/booking.types'
import type { Product } from '~/ts/types/jobManagement.types'

const JMStore = useJobManagementStore()
const props = defineProps<{
  title: string
  categoryNo: number
  category: Category & { products: Product[] }
  companyId: string
}>()
const { showSuccess, showError } = useMetruToast()
const isEditing = ref<boolean>(false)
const savedTitle = ref<string>(props.title)
const editableTitle = ref<string>(props.title)
const { confirm } = useConfirm()
const { t } = useI18n()

const emit = defineEmits(['delete'])

const saveEditing = async () => {
  if (JMStore.isCategoryNameTaken(editableTitle.value, props.categoryNo)) {
    showError({ message: t('jobManagement.category.duplicateName') })
    return
  }
  await JMStore.updateCategory({
    categoryName: editableTitle.value,
    categoryNo: props.categoryNo,
    companyId: props.companyId,
  })
  showSuccess({ message: t('jobManagement.category.updateSuccess') })
  savedTitle.value = editableTitle.value
  // Keep the store list in sync so later duplicate checks see the new name.
  const stored = JMStore.categoryList.find(cat => cat.categoryNo === props.categoryNo)
  if (stored) stored.categoryName = editableTitle.value
  isEditing.value = false
}

const deleteCategory = async () => {
  const confirmResponse = await confirm({
    title: t('jobManagement.deleteProduct'),
    message: t('jobManagement.deletecategoryText'),
  })

  if (confirmResponse.rejected) return
  const cat = props.category
  if (cat.products.length) {
    showError({ message: t('jobManagement.category.deleteError') })
    return
  }
  cat.isDelete = true
  cat.companyId = props.companyId
  await JMStore.updateCategory(cat)
  showSuccess({ message: t('jobManagement.category.deleteSuccess') })
  emit('delete', props.categoryNo)
}

const cancelEditing = () => {
  isEditing.value = false
  editableTitle.value = props.title
}
</script>
