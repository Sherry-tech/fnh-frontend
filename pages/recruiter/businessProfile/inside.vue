<template>
  <BaseCard class="mb-6">
    <template #content>
      <div class="grid grid-cols-4 gap-4">
        <div v-for="media in inside" :key="media.slNo" class="relative aspect-square overflow-clip rounded-lg">
          <BaseVideoPlayer v-if="isVideo(media.filePath)" :video-url="media.filePath" class="h-full w-full" />
          <div
            v-else
            class="col-span-1 aspect-square rounded-lg bg-cover bg-center"
            style="cursor: default"
            :style="{ 'background-image': 'url(' + media.filePath + ')' }"
          ></div>
          <BaseIcon
            class="text-md absolute right-2 top-2 z-20 cursor-pointer text-red-500 prime-trash"
            @click="deleteInside(media)"
          />
        </div>
        <Loading v-if="isLoading" class="!h-full" />
      </div>
      <div class="mt-10 text-center text-surface-600">
        <p class="mb-4 cursor-pointer text-center text-2xl text-primary-500" @click="fileInputRef?.click()">
          <span class="mb-2 block">{{ $t('Add new media here') }}</span>
          <BaseIcon class="text-4xl prime-plus" />
        </p>
        <input
          ref="fileInputRef"
          type="file"
          name="file"
          multiple
          class="hidden"
          accept="image/*,video/*"
          @change="onFileChange"
        />
      </div>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
import type { BPInside } from '~/ts/types/businessProfile.types'

const { getProfile, updateProfile, uploadInsideMedia, deleteInsideMedia } = useBusinessProfileStore()
const { inside } = storeToRefs(useBusinessProfileStore())

const fileInputRef = ref<HTMLInputElement | null>(null)
const { showSuccess, showWarning } = useMetruToast()
const { t } = useI18n()

const isLoading = ref(false)

const onFileChange = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  const file = files?.[0]
  const formData = convertToFormData({
    fileName: file,
  })
  await actionUpload(formData)
  target.value = ''
}

const actionUpload = async (formData: FormData) => {
  try {
    isLoading.value = true
    const slNo = inside.value?.length ? inside.value?.[inside?.value?.length - 1].slNo + 1 : 1
    await uploadInsideMedia({ formData, slNo })
    await getProfile()
    await updateProfile({ published: false })
    await getProfile()
    showUploadSuccess()
  } catch (e) {
    showUploadError()
  } finally {
    isLoading.value = false
  }
}

const { confirm } = useConfirm()

const deleteInside = async (inside: BPInside) => {
  try {
    const confirmResponse = await confirm({
      title: 'Delete Media?',
      message: 'Do you want to delete this media?',
    })
    if (confirmResponse.rejected) return
    else {
      await deleteInsideMedia(inside)
      await updateProfile({ published: false })
      await getProfile()
    }
  } catch (e) {
    console.log('e: ', e)
  }
}

const showUploadSuccess = () => {
  showSuccess({
    title: t('Media uploaded!'),
    message: t('The media was uploaded successfully!'),
  })
}
const showUploadError = () => {
  showWarning({
    title: t('Media upload failed!'),
    message: t('There was an issue when uploading the media.'),
  })
}
const isVideo = (link: string) => {
  const extension = link.split('.').pop()?.toLowerCase()
  if (extension === 'mp4' || extension === 'webm' || extension === 'mov') {
    return true
  }

  // Basic MIME type check from file name, can be expanded
  const mimeTypePatterns = {
    video: ['mp4', 'webm', 'mov', 'ogg', 'avi'],
  }

  if (mimeTypePatterns.video.includes(extension || '')) {
    return true
  }

  return false
}
</script>
