<template>
  <div>
    <RecruiterJobAdGallery :images="images" :selectedImages="selectedImages" @selectImage="selectImage" />
    <BaseSection :title="t('jobManagement.jobVideo.thumbnailTitle')" class="mb-4" border>
      <!-- Stacks below `sm`: the fixed 288px preview next to the button column
           does not fit a phone-width column. -->
      <div class="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
        <div class="h-48 w-full max-w-72 sm:w-72">
          <BaseSkeleton width="250px" height="160px" v-if="thumbnailLoading" />
          <BaseImage v-else :src="thumbnail || '/images/hiring-jobvideo.png'" pt:image="h-full w-full object-cover" />
        </div>
        <div class="w-full sm:w-auto">
          <p class="text-sm text-gray-500">{{ t('jobManagement.jobVideo.thumbnailHint') }}</p>
          <div class="mt-4 flex flex-col gap-4">
            <BaseButton v-if="!thumbnail" @click="open">{{ t('global.buttons.add') }}</BaseButton>
            <template v-else>
              <BaseButton :disabled="thumbnailLoading" @click="open">{{
                t('jobManagement.jobVideo.change')
              }}</BaseButton>
              <BaseButton
                :disabled="thumbnailLoading"
                variant="danger"
                :label="t('global.general.delete')"
                @click="_removeThumbnail"
              />
            </template>
          </div>
        </div>
      </div>
    </BaseSection>
    <BaseSection title="Jobvideo" border>
      <div v-if="jobVideoDisabled">
        <div class="flex flex-col items-center justify-center">
          <BaseIcon class="h-12 w-12 text-gray-500 prime-briefcase" />
          <p class="text-lg font-semibold">{{ t('jobManagement.jobVideo.disabled') }}</p>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 gap-8 overflow-y-auto md:grid-cols-2">
        <div v-if="selectedVideo" class="flex flex-col gap-4">
          <BaseVideoPlayer :poster-image="videoPlaceholder" :videoUrl="selectedVideo" showPlayIcon />
        </div>
        <div v-else class="flex items-center justify-center">
          <BaseIcon class="h-24 w-24 text-gray-300 prime-video" />
        </div>
        <div>
          <h3 v-if="!showList" class="mb-2 font-semibold">{{ jobAdDetail.jobTitle }}</h3>
          <div v-if="!showList">
            <div class="flex flex-col items-start justify-center gap-2">
              <a v-if="selectedVideo" :href="selectedVideo" download target="_blank">
                <BaseButton :label="t('global.general.download')" />
              </a>
              <BaseButton
                :label="selectedVideo ? t('jobManagement.jobVideo.change') : t('global.buttons.add')"
                @click="showList = true"
              />
              <BaseButton
                v-if="selectedVideo"
                severity="secondary"
                :label="t('global.general.delete')"
                @click="handleDelete"
              />
            </div>
            <h3 class="my-2 font-semibold">{{ t('jobManagement.jobVideo.share') }}</h3>

            <div class="flex items-center justify-start gap-2">
              <a
                :class="[!!selectedVideo ? '' : 'pointer-events-none']"
                :href="`https://www.facebook.com/sharer/sharer.php?u=${jobAdLink}`"
                target="_blank"
              >
                <BaseButton :disable="!selectedVideo" rounded icon="pi pi-facebook" />
              </a>
              <a
                :class="[!!selectedVideo ? '' : 'pointer-events-none']"
                :href="`https://www.linkedin.com/shareArticle?mini=true&url=${jobAdLink}&title=Jobreel%20-%20metru&source=metru`"
                target="_blank"
              >
                <BaseButton :disable="!selectedVideo" rounded icon="pi pi-linkedin" />
              </a>
              <a
                :class="[!!selectedVideo ? '' : 'pointer-events-none']"
                :href="`https://www.xing.com/app/user?op=share&url=${jobAdLink}`"
                target="_blank"
              >
                <BaseButton :disable="!selectedVideo" rounded class="!p-2">
                  <img src="/job/xing.png" class="w-6" />
                </BaseButton>
              </a>
            </div>
          </div>
          <div v-if="showList">
            <div class="flex items-center justify-between">
              <p class="text-lg font-semibold">{{ t('jobManagement.jobVideo.selectTitle') }}</p>
              <BaseIcon class="prime cursor-pointer prime-times" @click="showList = false" />
            </div>
            <div class="mt-4 flex flex-col gap-4">
              <div
                v-for="(video, indx) in jobVideos"
                :key="video._id.$oid"
                class="flex items-center justify-between gap-2 rounded-lg border p-4"
              >
                <BaseVideoPlayer
                  :poster-image="videoPlaceholder"
                  showPlayIcon
                  :video-url="video.jobReelPath"
                  class="h-16 w-24 rounded-lg"
                />
                <div class="flex flex-col">
                  <p class="mb-2 block text-center">
                    {{ video.jobReelTitle || t('jobManagement.jobVideo.fallbackTitle', { index: indx + 1 }) }}
                  </p>
                  <BaseButton @click="handleSelect(video.jobReelPath)">{{ t('global.general.select') }}</BaseButton>
                </div>
              </div>
            </div>
          </div>
          <div v-if="showList && !jobVideos.length" class="flex flex-col items-center justify-center gap-4 text-center">
            <div>
              <p class="text-lg font-semibold">{{ t('jobManagement.jobVideo.noneAvailable') }}</p>
              <p class="text-sm text-gray-500">{{ t('jobManagement.jobVideo.useApp') }}</p>
            </div>
          </div>
        </div>
      </div>
    </BaseSection>
    <div class="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-between">
      <div class="flex gap-2">
        <BaseButton class="flex-1 sm:flex-none" @click="emit('previous')">{{
          t('jobManagement.JC.previous')
        }}</BaseButton>
        <BaseButton class="flex-1 sm:flex-none" @click="save">{{ t('jobManagement.JC.save') }}</BaseButton>
      </div>
      <BaseButton class="w-full sm:w-auto" @click="handleContinue">{{ t('jobManagement.JAInfo.continue') }}</BaseButton>
    </div>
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
import videoPlaceholder from '../public/images/placeholderVideo.png'
import type { JobAdDetail } from '~/ts/types/job.types'

const props = defineProps<{
  jobAdDetail: JobAdDetail['JobAd'][0]
  companyDetails: JobAdDetail['JobAd'][0]['companyProfile'][0]
}>()

const emit = defineEmits(['previous', 'next'])

const jobAdLink = computed(() => {
  const job = props.jobAdDetail
  return `${window.location.origin}/job/${job.bookingId}/${job.companyId.$oid}/${window.btoa(
    job.Jobcode && job.Jobcode[0]?._id.$oid,
  )}`
})

const jobVideos = computed(() => {
  return props.jobAdDetail.JobReel
})
const thumbnail = ref(props.jobAdDetail.thumbNailLink || '')
const { t } = useI18n()
const { showError, showWarning } = useMetruToast()
const { query } = useRoute()
const thumbnailLoading = ref<boolean>(false)
const { uploadThumbnail, removeThumbnail, updateGeneralInformation } = useJobStore()
const showList = ref<boolean>(false)
const selectedVideo = ref<string>(props.jobAdDetail.jobReelLink)
const selectedImages = ref<string[]>(props.jobAdDetail.previewImages)
const jobVideoDisabled = computed(() => {
  return !props.jobAdDetail || !props.jobAdDetail.Booking.length || !props.jobAdDetail.Booking[0].jobReelTag
})

const handleContinue = async () => {
  try {
    await updateGeneralInformation({
      companyId: query.companyId,
      bookingId: query.bookingId,
      previewImages: selectedImages.value,
    })
    emit('next')
  } catch (e) {
    console.error(e)
  }
}

const save = async () => {
  try {
    await updateGeneralInformation({
      companyId: query.companyId,
      bookingId: query.bookingId,
      previewImages: selectedImages.value,
    })
    navigateTo('/recruiter/jobManagement')
  } catch (e) {
    console.error(e)
  }
}

const selectImage = (image: string) => {
  if (isSelected(image)) {
    selectedImages.value = selectedImages.value.filter(i => i !== image)
  } else if (selectedImages.value.length < 4) {
    selectedImages.value.push(image)
  } else {
    showError({ message: t('jobManagement.jobVideo.maxImages') })
  }
}

const isSelected = (image: string) => {
  return selectedImages.value.some(i => i === image)
}

const handleSelect = async (link: string) => {
  try {
    await updateGeneralInformation({
      companyId: query.companyId,
      bookingId: query.bookingId,
      jobReelLink: link,
    })
    selectedVideo.value = link
    showList.value = false
  } catch (e) {
    console.error(e)
  }
}

const handleDelete = async () => {
  try {
    await updateGeneralInformation({
      companyId: query.companyId,
      bookingId: query.bookingId,
      jobReelLink: '',
    })
    selectedVideo.value = ''
  } catch (e) {
    console.error(e)
  }
}

const images = computed(() => {
  return props.companyDetails.companyImageGallery
})
const { open, onChange } = useFileDialog({
  accept: 'image/png, image/jpeg',
  reset: true,
})

onChange(async files => {
  if (files) {
    const file = files[0]
    if (file.size > 2 * 1024 * 1024) {
      // You can replace this with a toast notification
      showWarning({ message: t('jobManagement.jobVideo.fileTooLarge') })
      return
    }
    try {
      thumbnailLoading.value = true
      if (thumbnail.value) {
        await removeThumbnail({ companyId: query.companyId, bookingId: query.bookingId })
      }
      const res = await uploadThumbnail({ imageFile: file, companyId: query.companyId, bookingId: query.bookingId })
      thumbnail.value = res.thumbNailLink
      thumbnailLoading.value = false
    } catch (e) {
      thumbnailLoading.value = false
      console.error(e)
    }
  }
})

const _removeThumbnail = async () => {
  try {
    thumbnailLoading.value = true
    await removeThumbnail({ companyId: query.companyId, bookingId: query.bookingId })
    thumbnail.value = ''
    thumbnailLoading.value = false
  } catch (e) {
    thumbnailLoading.value = false
    console.error(e)
    throw e
  }
}
</script>
