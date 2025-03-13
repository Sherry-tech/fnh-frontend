<template>
  <div>
    <div class="relative mx-auto mb-6 overflow-hidden rounded-lg">
      <div
        v-if="false"
        class="z-100 absolute flex h-full w-full flex-col items-center justify-center bg-surface-100 text-white opacity-85"
      >
        <div class="text-xl font-medium">{{ $t('CU.upgrading') }}</div>
        <div>{{ $t('CU.workingOnVideos') }}</div>
      </div>

      <div v-if="uploading || deleting" class="absolute z-10 flex h-full w-full items-center justify-center">
        <BaseProgressSpinner style="width: 50px; height: 50px" strokeWidth="5" />
      </div>

      <div
        v-if="!videoLink"
        class="flex h-[160px] cursor-pointer items-center justify-center bg-surface-100 pb-5 pt-10"
        :class="[uploading || deleting ? 'blur-sm' : '']"
      >
        <div class="p-3 text-surface-400" @click="inputRef?.click()">
          <!-- <img class="videoIcon mx-auto" src="@/assets/images/candidate/closeup/videoIcon.png" alt="videoIcon" /> -->
          <BaseIcon class="w-full text-2xl ph-camera-plus" />
          <p class="mx-auto mt-1 text-center">{{ $t('CU.uploadVideo') }}</p>
        </div>
        <input ref="inputRef" type="file" class="hidden" accept="video/mp4, video/quicktime" @change="onFileChange" />
        <video ref="videoPlayer" class="hidden" />
      </div>

      <div
        v-else
        class="relative flex h-[160px] flex-col items-end bg-cover bg-center"
        :class="[`bg-url-[${candidateProfilePicture}] ${uploading || deleting ? 'blur-sm' : ''}`]"
      >
        <BaseVideoPlayer :videoUrl="videoLink" showDownload showPlayIcon />
        <i
          class="iconify absolute right-2 top-2 z-[6] cursor-pointer text-primary-500 prime-times"
          @click="handleDelete"
        />
      </div>

      <div
        class="flex items-center justify-between bg-secondary-500 text-white"
        :class="[videoName === 'CoverLetter' ? 'py-1' : '']"
      >
        <h4 class="px-2 text-lg">
          {{ videoName }}
        </h4>
        <div v-if="videoName !== 'CoverLetter'" class="mr-1 flex items-center">
          <BaseSelect
            pt:root:class="border-0 bg-transparent"
            pt:dropdown:class="text-white"
            name="pageNumber"
            pt:label:class="text-white"
            :options="pagesOptions"
            :loading="uploading || deleting"
            @change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as yup from 'yup'
import type { SelectChangeEvent } from 'primevue/select'
const candidateStore = useCandidateStore()
const { confirm } = useConfirm()
const { closeupPrivateDetails: closeup } = storeToRefs(candidateStore)

const props = defineProps<{
  videoLink: string
  videoName: string
  candidateProfilePicture: string | undefined | null
  page: number
}>()
const defaultPageValue = computed(() => ({ label: `Page ${props.page}`, value: props.page }))
const { setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    yup.object({
      pageNumber: yup.object({ label: yup.string(), value: yup.number() }).default(defaultPageValue.value),
    }),
  ),
})

const { upload, CUdelete } = useCloseupStore()
const auth = useAuthStore()
const uploading = ref<boolean>(false)
const deleting = ref<boolean>(false)
const pageSelected = ref<{ label: string; value: number }>(defaultPageValue.value)
const { showWarning, showSuccess } = useMetruToast()
const inputRef = ref<HTMLInputElement | null>(null)
const videoPlayer = ref<HTMLMediaElement | null>(null)

const emit = defineEmits(['change'])

const onFileChange: NonNullable<HTMLInputElement['onchange']> = async event => {
  try {
    const target = event.target as HTMLInputElement
    const file = target.files![0]
    const resolution = await videoResolution(file)
    if (
      resolution > 720 ||
      file.size > 100 * 1024 * 1024 ||
      (file.type !== 'video/mp4' && file.type !== 'video/quicktime')
    ) {
      showWarning({ message: 'Please upload an MP4 file with a max size of 100 Mb & 720p or less resolution' })
      return
    }
    const data = {
      candidateEmail: auth.userEmail,
      candidateAccessible: true,
      metruAccessible: true,
      [`metruVideo${props.videoName}`]: file,
      [`metruVideo${props.videoName}Page`]: props.page,
    }
    uploading.value = true
    await upload(data)
    uploading.value = false
    emit('change')
    showSuccess({ message: 'The file was successfully uploaded!' })
  } catch (e) {
    uploading.value = false
    console.log('e: ', e)
  }
}

const handlePageChange = async (e: SelectChangeEvent) => {
  try {
    console.log('value', e.value)
    console.log('value default', props.page)
    const value = e.value.value

    if (!props.videoLink) {
      showWarning({ message: 'Please upload a video first in order to change the page number' })
      return
    }
    uploading.value = true
    if (pagesUtilized.value?.includes(value)) {
      showWarning({
        message: `There is a video already placed on page ${value}, Please change the page number for the other video before placing this one.`,
      })
      setFieldValue('pageNumber', pageSelected.value)
      uploading.value = false
      return
    }

    if (props.videoName === 'CV' && closeup.value && value > closeup.value.metruVideoSkillsPage) {
      showWarning({
        message: `CV video can't be placed after Skills video`,
      })
      setFieldValue('pageNumber', pageSelected.value)
      uploading.value = false
      return
    }

    if (props.videoName === 'Skills' && closeup.value && value < closeup.value.metruVideoCVPage) {
      showWarning({
        message: `Skills video can't be placed before CV video`,
      })
      setFieldValue('pageNumber', pageSelected.value)
      uploading.value = false
      return
    }

    await upload({
      candidateEmail: auth.userEmail,
      candidateAccessible: true,
      metruAccessible: true,
      [`metruVideo${props.videoName}Page`]: value,
    })
    pageSelected.value = value
    showSuccess({ message: 'Page number update successfully!' })
    emit('change')
    uploading.value = false
  } catch (e) {
    console.log(e)
    uploading.value = false
  }
}

const handleDelete = async () => {
  try {
    const confirmResponse = await confirm({
      title: 'Delete Video?',
      message: 'Are you sure you want to delete video?',
    })
    if (confirmResponse.rejected) return
    deleting.value = true
    await CUdelete({
      candidateEmail: auth.userEmail,
      [`metruVideo${props.videoName}`]: true,
    })
    deleting.value = false
    emit('change')
  } catch (e) {
    deleting.value = false
  }
}

const videoResolution = (file: File) => {
  return new Promise<number>(resolve => {
    const url = URL.createObjectURL(file)
    videoPlayer.value!.src = url
    videoPlayer.value!.addEventListener('loadedmetadata', function () {
      const width = (this as HTMLVideoElement).videoWidth
      const height = (this as HTMLVideoElement).videoHeight
      width > height ? resolve(height) : resolve(width)
    })
  })
}

const numberOfPages = computed((): number => {
  return closeup && closeup.value?.pages.length ? closeup.value.pages.length : 8
})

const pagesOptions = computed(() => {
  return Array.from(Array(numberOfPages.value).keys())
    .map(num => {
      return { label: `Page ${num + 1}`, value: num + 1 }
    })
    .filter(opt => opt.value > 1)
})

const pagesUtilized = computed((): number[] | undefined => {
  if (closeup.value) {
    return [closeup.value.metruVideoCVPage, closeup.value.metruVideoSkillsPage, closeup.value.metruVideoCoverLetterPage]
  } else return undefined
})
</script>
