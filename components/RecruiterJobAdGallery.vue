<template>
  <BaseSection
    title="Upload pictures for the company gallery and select 4 of them"
    :subtitle="`${images.length} pictures uploaded`"
  >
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
        class="group relative h-48 w-full cursor-pointer"
        @click="selectImage(image)"
      >
        <BaseImage :src="image.src" class="h-full w-full rounded-lg object-cover" />
        <div class="absolute inset-0 rounded-lg bg-black bg-opacity-50 opacity-0 group-hover:opacity-100">
          <BaseIcon v-if="!isSelected(image)" class="absolute right-2 top-2 h-6 w-6 text-white prime-check-circle" />
        </div>
        <div v-if="isSelected(image)" class="absolute inset-0 rounded-lg border-4 border-primary">
          <BaseIcon class="absolute right-2 top-2 h-6 w-6 text-white prime-check-circle" />
        </div>
      </div>
    </div>
  </BaseSection>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useFileDialog } from '@vueuse/core'
import type { UseFileDialogOptions } from '@vueuse/core'
import BaseSection from '~/components/base/Section.vue'
import BaseImage from '~/components/base/Image.vue'
import BaseIcon from '~/components/base/Icon.vue'
import useMetruToast from '~/composables/useMetruToast'

interface Image {
  src: string
}

const { open, onChange } = useFileDialog({
  accept: 'image/*',
  multiple: true,
} as UseFileDialogOptions)

const images = ref<Image[]>([])
const selectedImages = ref<Image[]>([])
const { showError } = useMetruToast()

onChange(files => {
  if (files) {
    if (images.value.length + files.length > 20) {
      showError({ message: 'You can upload a maximum of 20 images.' })
      return
    }
    for (const file of files) {
      const reader = new FileReader()
      reader.onload = e => {
        images.value.push({ src: e.target?.result as string })
      }
      reader.readAsDataURL(file)
    }
  }
})

const selectImage = (image: Image) => {
  if (isSelected(image)) {
    selectedImages.value = selectedImages.value.filter(i => i.src !== image.src)
  } else if (selectedImages.value.length < 4) {
    selectedImages.value.push(image)
  } else {
    showError({ message: 'You can select a maximum of 4 images.' })
  }
}

const isSelected = (image: Image) => {
  return selectedImages.value.some(i => i.src === image.src)
}
</script>
