<template>
  <div
    class="group relative flex aspect-square w-full items-center justify-center rounded-md bg-cover bg-center"
    :style="{ 'background-image': `url(${image || ''})` }"
  >
    <div
      v-if="!isUploading"
      class="absolute left-0 top-0 hidden h-full w-full items-center justify-center rounded-md backdrop-blur-sm group-hover:flex"
    >
      <BaseIcon v-if="!image" class="cursor-pointer text-6xl text-primary-500 prime-upload" @click="selectImage" />
      <BaseIcon v-else class="text-6xl text-primary-500 prime-times" @click="handleDelete" />
    </div>
    <div
      v-else
      class="absolute left-0 top-0 flex h-full w-full items-center justify-center rounded-md backdrop-blur-sm"
    >
      <BaseIcon class="animate-spin text-6xl text-primary-500 prime-spinner" />
    </div>

    <div v-if="!image && !props.showDefaultImg" class="flex flex-col items-center text-center">
      <BaseIcon class="prime mb-1 prime-building" />
      <span class="text-sm">Upload image under 5MB</span>
    </div>
    <div v-if="!image && props.showDefaultImg" class="flex flex-col items-center text-center">
      <img :src="defaultImg" />
    </div>
  </div>

  <input ref="fileInput" type="file" name="image" class="hidden" accept="image/*" @change="openCropper" />

  <BaseDialog
    v-model:visible="visible"
    :header="$t('candidate.dashboard.profile.cropProfilePicText')"
    pt:content=""
    pt:title="text-center w-full"
    pt:mask:class="backdrop-blur-sm"
  >
    <cropper
      ref="cropperRef"
      class="h-[50vh] w-[80vw]"
      backgroundClass="!bg-surface-700"
      :defaultSize="defaultSize"
      :src="selectedImage"
      :stencilProps="{
        aspectRatio: 4 / 4,
      }"
    />
    <template #footer>
      <BaseButton @click="visible = false">{{ $t('global.buttons.cancel') }}</BaseButton>
      <BaseButton severity="secondary" @click="crop">{{ $t('global.buttons.save') }}</BaseButton>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import defaultImg from '/user/default-pic.png'
import { Cropper, type TransformParams } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'
import 'vue-advanced-cropper/dist/theme.bubble.css'
const fileInput = ref<HTMLInputElement>()
const cropperRef = ref<InstanceType<typeof Cropper>>()
const visible = ref(false)
const selectedImage = ref<FileReader['result']>()
const [isUploading, toggleUploading] = useToggle()
const croppedImage = ref<File>()
const { showError } = useMetruToast()

const props = defineProps<{
  image?: string
  delete?: (payload?: Record<string, any>) => Promise<any>
  upload: (payload: Record<string, any>) => Promise<any>
  keyName: string
  showDefaultImg?: boolean
}>()

const defaultSize = ({ imageSize, visibleArea }: TransformParams) => {
  return {
    width: (visibleArea || imageSize).width,
    height: (visibleArea || imageSize).height,
  }
}

const selectImage = () => {
  fileInput.value?.click()
}

const crop = () => {
  if (!cropperRef.value) return
  const { canvas } = cropperRef.value.getResult()
  canvas?.toBlob(blob => {
    if (!blob) return
    croppedImage.value = new File([blob], 'image.png', { type: blob?.type || 'image/png' })
    visible.value = false
    handleUpload()
  })
}

const openCropper = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && file.size < 5 * 1024 * 1024) {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = e => {
      selectedImage.value = e.target?.result
      visible.value = true
    }
  } else {
    showError({ message: 'Invalid image' })
  }
}

const handleDelete = async () => {
  toggleUploading(true)
  try {
    props.delete && (await props.delete())
  } catch (e) {
    // ignore
  } finally {
    // Clear the native file input so selecting the same file again triggers `change`
    // Note: for security reasons browsers only allow clearing file inputs by assigning an empty string.
    if (fileInput.value) fileInput.value.value = ''
    toggleUploading(false)
  }
}

const handleUpload = async () => {
  try {
    toggleUploading(true)
    const payload: Record<string, any> = {}
    payload[props.keyName] = croppedImage.value
    props.upload && (await props.upload(payload))
    toggleUploading(false)
  } catch (e) {
    toggleUploading(false)
  }
}
</script>
