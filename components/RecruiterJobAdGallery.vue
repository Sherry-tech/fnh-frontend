<template>
  <BaseSection class="mb-4" :title="$t('jobManagement.JobAdContact.galleryTitle')" border>
    <template #icons>
      {{ `${images.length} ${$t('jobManagement.JobAdContact.picturesUploaded')}` }}
    </template>
    <div class="grid grid-cols-3 gap-4">
      <div
        class="flex h-48 w-full cursor-pointer items-center justify-center rounded-lg bg-gray-200"
        @click="() => open()"
      >
        <BaseIcon class="h-12 w-12 text-gray-400 prime-upload" />
      </div>
      <div
        v-for="(image, index) in images"
        :key="index"
        class="group relative h-48 w-full cursor-pointer rounded-lg"
        :class="{ 'border-4 border-primary': isSelected(image) }"
        @click="emit('selectImage', image)"
      >
        <img :src="image" class="h-full w-full rounded-none object-cover" />
        <div class="absolute inset-0 rounded-lg bg-black bg-opacity-50 opacity-0 group-hover:opacity-100">
          <!-- <BaseIcon v-if="!isSelected(image)" class="absolute right-2 top-2 h-6 w-6 text-white prime-check-circle" /> -->
        </div>
        <div v-if="isSelected(image)" class="absolute inset-0 rounded-lg">
          <!-- <BaseIcon class="absolute right-2 top-2 h-6 w-6 text-white prime-check-circle" /> -->
        </div>

        <BaseIcon
          class="absolute bottom-0 left-1/2 -translate-x-1/2 text-white opacity-0 prime-trash group-hover:opacity-100"
          @click="(e: any) => deleteImage(image, e)"
        />
      </div>
      <BaseSkeleton width="240px" height="160px" v-if="uploadingImage" />
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import { useFileDialog } from '@vueuse/core'
import type { UseFileDialogOptions } from '@vueuse/core'

const { t } = useI18n()

const props = defineProps<{
  images: string[]
  selectedImages: string[]
}>()

const emit = defineEmits(['selectImage'])

const { open, onChange } = useFileDialog({
  accept: 'image/gif, image/jpeg, image/bmp, image/png',
  multiple: true,
  reset: true,
} as UseFileDialogOptions)

const jobStore = useJobStore()
const { query } = useRoute()
const uploadingImage = ref<boolean>(false)
const { showError, showWarning } = useMetruToast()
const { confirm } = useConfirm()

const isSelected = (image: string) => {
  return props.selectedImages.some(i => i === image)
}

onChange(async files => {
  if (files) {
    if (props.images.length + files.length > 20) {
      showError({ message: t('jobManagement.JobAdContact.maxImagesError') })
      return
    }
    const promises = []
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        showWarning({ message: t('jobManagement.JobAdContact.imageSizeError') })
        break
      }
      try {
        promises.push(jobStore.uploadCompanyImage({ companyImageGallery: file }))
        uploadingImage.value = true
        await Promise.all(promises)
        await jobStore.getJobAdById({
          companyId: query.companyId,
          bookingId: query.bookingId,
        })
        uploadingImage.value = false
      } catch (e) {
        uploadingImage.value = false
        console.error(e)
      }
    }
  }
})

const deleteImage = async (image: string, e: any) => {
  try {
    const confirmResponse = await confirm({
      title: t('jobManagement.JobAdContact.deleteTitle'),
      message: t('jobManagement.JobAdContact.deleteMessage'),
    })

    if (confirmResponse.rejected) return
    const images = props.images
    e.stopPropagation()
    if (isSelected(image)) {
      emit('selectImage', image)
    }
    await jobStore.deleteImage({
      image,
    })
    await jobStore.updateGeneralInformation({
      companyId: query.companyId,
      bookingId: query.bookingId,
      previewImages: images.filter(img => img !== image),
    })
    await jobStore.getJobAdById({
      companyId: query.companyId,
      bookingId: query.bookingId,
    })
  } catch (e) {
    console.error(e)
  }
}
</script>
