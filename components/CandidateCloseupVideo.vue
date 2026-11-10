<template>
  <div>
    <div class="relative mx-auto mb-6 overflow-hidden rounded-lg">
      <div
        v-if="upgrading"
        class="absolute z-[100] flex h-full w-full flex-col items-center justify-center bg-black/70 text-white opacity-85"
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
          {{ $t(`candidate.closeup.videoNames.${videoName}`) }}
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
  upgrading?: boolean
}>()
const { t } = useI18n()
// `videoName` doubles as the API field suffix (metruVideo<Name>Page), so only its display is translated.
const pageLabel = (n: number) => t('candidate.closeup.page', { n })
const defaultPageValue = computed(() => ({ label: pageLabel(props.page), value: props.page }))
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
      showWarning({ message: t('candidate.closeup.videoRequirements') })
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
    showSuccess({ message: t('candidate.closeup.uploadSuccess') })
  } catch (e) {
    uploading.value = false
    console.log('e: ', e)
  }
}

const handlePageChange = async (e: SelectChangeEvent) => {
  try {
    const value = e.value.value

    if (!props.videoLink) {
      showWarning({ message: t('candidate.closeup.uploadVideoFirst') })
      return
    }
    uploading.value = true
    if (pagesUtilized.value?.includes(value)) {
      showWarning({
        message: t('candidate.closeup.pageTaken', { n: value }),
      })
      setFieldValue('pageNumber', pageSelected.value)
      uploading.value = false
      return
    }

    if (props.videoName === 'CV' && closeup.value && value > closeup.value.metruVideoSkillsPage) {
      showWarning({
        message: t('candidate.closeup.cvAfterSkills'),
      })
      setFieldValue('pageNumber', pageSelected.value)
      uploading.value = false
      return
    }

    if (props.videoName === 'Skills' && closeup.value && value < closeup.value.metruVideoCVPage) {
      showWarning({
        message: t('candidate.closeup.skillsBeforeCv'),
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
    pageSelected.value = { label: pageLabel(value), value }
    showSuccess({ message: t('candidate.closeup.pageUpdated') })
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
      title: t('candidate.closeup.deleteVideoTitle'),
      message: t('candidate.closeup.deleteVideoMessage'),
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
      return { label: pageLabel(num + 1), value: num + 1 }
    })
    .filter(opt => opt.value > 1)
})

const pagesUtilized = computed((): number[] | undefined => {
  if (closeup.value) {
    return [closeup.value.metruVideoCVPage, closeup.value.metruVideoSkillsPage, closeup.value.metruVideoCoverLetterPage]
  } else return undefined
})
</script>
