<template>
  <div class="w-full">
    <div v-if="videoUrl" class="w-full">
      <div class="flex items-center justify-end">
        <BaseIcon class="prime cursor-pointer text-red-500 prime-times" @click="_removeVideo" />
      </div>
      <div class="h-[350px]">
        <BaseVideoPlayer poster-image=" " :videoUrl="videoUrl" displayAsIs />
      </div>
    </div>

    <div
      v-else
      class="relative flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-2 py-6 text-center hover:border-primary-400"
      :class="{ 'ring-2 ring-primary-400': isDragging }"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
      @click="openFileDialog"
    >
      <input
        ref="fileInput"
        class="hidden"
        type="file"
        accept="video/mp4,video/mov,video/m4v,.mp4,.mov,.m4v"
        @change="onFileChange"
      />
      <BaseIcon class="prime mb-4 text-3xl text-primary-500 prime-cloud-upload" />
      <p class="mb-1 text-lg font-medium">
        {{ t('jobManagement.JC.dropFile') }} <span class="block">{{ t('jobManagement.JC.or') }}</span>
        <span class="block text-primary-500 underline">{{ t('jobManagement.JC.clickToUpload') }}</span>
      </p>
      <p class="text-sm text-neutral-500">{{ t('jobManagement.JC.videoHint') }}</p>

      <div v-if="progress > 0" class="mt-8 w-4/5 max-w-xl">
        <BaseProgressBar :value="Math.round(progress)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import getBlobDuration from 'get-blob-duration'
import { ref } from 'vue'

const { t } = useI18n()

const props = defineProps<{
  companyId: string | number
  bookingId: string
  url: string | undefined
  quesNo?: number
  index?: number
  onboarding?: boolean
}>()

const emit = defineEmits(['uploaded'])

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const progress = ref(0)
const videoUrl = ref<string>(props.url || '')
const { showWarning } = useMetruToast()
const { uploadVideo, uploadQuestionVideo, removeQuestionVideo, removeVideo } = useJobcodeStore()
const { jobCodeQuestions, jobcodeDataByBookingId, onboardingVideo } = storeToRefs(useJobcodeStore())

watch(
  () => props.url,
  newVal => {
    if (!videoUrl.value) videoUrl.value = newVal!
  },
)
const reset = () => {
  progress.value = 0
}

const openFileDialog = () => fileInput.value?.click()

const validateFile = (file: File) => {
  const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-m4v']
  const maxSize = 100 * 1024 * 1024 // 100MB
  return allowedTypes.includes(file.type) && file.size <= maxSize
}

const _removeVideo = async () => {
  try {
    if (props.onboarding) {
      await removeVideo({
        bookingId: props.bookingId,
        companyId: props.companyId,
      })
      videoUrl.value = ''
    } else {
      await removeQuestionVideo({
        bookingId: props.bookingId,
        companyId: props.companyId,
        quesNo: props.quesNo,
      })
      videoUrl.value = ''
      emit('uploaded', '')
    }
  } catch (e) {
    console.error(e)
  }
}

const handleFile = async (file: File) => {
  if (!validateFile(file)) {
    showWarning({ message: t('jobManagement.JC.invalidVideo') })
    return
  }
  reset()
  const payload: any = {
    companyId: String(props.companyId),
    bookingId: String(props.bookingId),
    videoFile: file,
    progress: (evt: ProgressEvent) => {
      if (!evt.total) return
      progress.value = (evt.loaded / evt.total) * 100
    },
  }
  const duration = await getBlobDuration(file)
  if (!props.onboarding) {
    payload.quesNo = props.quesNo
    payload.questionViewTime = Math.ceil(duration)
  }
  let url
  try {
    if (props.onboarding) {
      const res = await uploadVideo(payload)
      // await getJobCodeByBookingId(props.bookingId)
      jobcodeDataByBookingId.value = [{ ...jobcodeDataByBookingId.value[0], _id: res._id }]
      url = res.video_path
      onboardingVideo.value = url
    } else {
      const res = await uploadQuestionVideo(payload)
      const questions = jobCodeQuestions.value
      questions[props.index!].questionViewTime = Math.ceil(duration)
      questions[props.index!].video_path = res.video_path
      if (jobcodeDataByBookingId.value[0]) {
        // await updateJC({
        //   companyId: props.companyId,
        //   bookingId: props.bookingId,
        //   id: jobcodeDataByBookingId.value![0]._id.$oid,
        //   questions: questions,
        // })
      } else {
        // await createJC({
        //   companyId: props.companyId,
        //   bookingId: props.bookingId,
        //   questions: questions,
        // })
      }
      url = res.video_path
      emit('uploaded', url, Math.ceil(duration))
      // getJobCodeByBookingId(props.bookingId)
    }
    progress.value = 0
    videoUrl.value = URL.createObjectURL(file)
  } catch (e) {
    progress.value = 0
    console.error(e)
  }
}

const onFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files && input.files[0]
  if (file) handleFile(file)
  if (input) input.value = ''
}

const onDragOver = () => (isDragging.value = true)
const onDragLeave = () => (isDragging.value = false)
const onDrop = (e: DragEvent) => {
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) handleFile(file)
}
</script>

<style scoped></style>
