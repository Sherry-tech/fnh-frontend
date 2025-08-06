<template>
  <div>
    <RecruiterJobAdGallery />
    <BaseSection title="JobAD Thumbnail">
      <div class="flex items-center gap-8">
        <BaseImage :src="thumbnail || '/images/hiring-jobvideo.png'" class="h-48 w-72 rounded-lg object-cover" />
        <div>
          <p class="text-sm text-gray-500">Upload picture .png or .jpg max. 2 MB</p>
          <div class="mt-4 flex flex-col gap-4">
            <BaseButton v-if="!thumbnail" @click="open">Add</BaseButton>
            <template v-else>
              <BaseButton @click="open">Change</BaseButton>
              <BaseButton variant="danger" @click="thumbnail = ''">Delete</BaseButton>
            </template>
          </div>
        </div>
      </div>
    </BaseSection>
    <BaseSection title="Jobvideo" :disabled="jobVideoDisabled">
      <div v-if="jobVideoDisabled" class="relative">
        <div class="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white bg-opacity-75">
          <BaseIcon class="h-12 w-12 text-gray-500 prime-briefcase" />
          <p class="mt-2 text-lg font-semibold">Jobvideo disabled</p>
        </div>
      </div>
      <div v-if="!jobVideos.length" class="flex flex-col items-center justify-center gap-4 text-center">
        <BaseIcon name="film" class="h-24 w-24 text-gray-300" />
        <div>
          <p class="text-lg font-semibold">No Jobvideo available</p>
          <p class="text-sm text-gray-500">
            Please use the metru Jobvideo App for your job posting to produce Jobvideo
          </p>
        </div>
      </div>
      <div v-else class="grid grid-cols-2 gap-8">
        <div v-if="selectedVideo" class="flex flex-col gap-4">
          <BaseVideoPlayer :video-url="selectedVideo.src" />
        </div>
        <div v-else class="flex items-center justify-center">
          <BaseIcon class="h-24 w-24 text-gray-300 prime-video" />
        </div>
        <div>
          <p class="text-lg font-semibold">Select a Jobvideo.</p>
          <div class="mt-4 flex flex-col gap-4">
            <div
              v-for="video in jobVideos"
              :key="video.id"
              class="flex items-center justify-between rounded-lg border p-4"
            >
              <div class="flex items-center gap-4">
                <BaseVideoPlayer :video-url="video.src" class="h-16 w-24 rounded-lg" />
                <p>{{ video.title }}</p>
              </div>
              <BaseButton @click="selectedVideo = video">Select</BaseButton>
            </div>
          </div>
        </div>
      </div>
    </BaseSection>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useFileDialog } from '@vueuse/core'
import RecruiterJobAdGallery from '~/components/RecruiterJobAdGallery.vue'
import BaseSection from '~/components/base/Section.vue'
import BaseImage from '~/components/base/Image.vue'
import BaseButton from '~/components/base/Button.vue'
import BaseVideoPlayer from '~/components/base/VideoPlayer.vue'
import BaseIcon from '~/components/base/Icon.vue'

const thumbnail = ref('')
const jobVideoDisabled = ref(false)
const jobVideos = ref([
  { id: 1, title: 'JobVideo 1', src: 'https://www.w3schools.com/html/mov_bbb.mp4' },
  { id: 2, title: 'JobVideo 2', src: 'https://www.w3schools.com/html/mov_bbb.mp4' },
])
const selectedVideo = ref<{ id: number; title: string; src: string } | null>(null)

const { open, onChange } = useFileDialog({
  accept: 'image/png, image/jpeg',
})

onChange(files => {
  if (files) {
    const file = files[0]
    if (file.size > 2 * 1024 * 1024) {
      // You can replace this with a toast notification
      alert('File size should not exceed 2MB')
      return
    }
    const reader = new FileReader()
    reader.onload = e => {
      thumbnail.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
})
</script>
