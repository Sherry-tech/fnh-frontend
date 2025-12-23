<template>
  <div class="flex flex-col gap-4">
    <div
      class="group relative aspect-square w-full rounded-md bg-cover bg-center"
      :style="{ 'background-image': `url(${profileImage || defaultImg})` }"
      @click="selectImage"
    >
      <div
        v-if="!isUploading && !isRecruiter"
        class="absolute left-0 top-0 hidden h-full w-full items-center justify-center rounded-md backdrop-blur-sm group-hover:flex"
      >
        <BaseIcon class="text-6xl text-primary-500 prime-upload" />
      </div>
      <div
        v-else-if="!isRecruiter"
        class="absolute left-0 top-0 flex h-full w-full items-center justify-center rounded-md backdrop-blur-sm"
      >
        <BaseIcon class="animate-spin text-6xl text-primary-500 prime-spinner" />
      </div>
    </div>

    <input ref="fileInput" type="file" name="image" class="hidden" accept="image/*" @change="openCropper" />
    <div class="flex flex-col gap-2" v-if="!isRecruiter">
      <BaseButton v-if="!profileImage" class="w-full" @click="selectImage">
        {{ $t('candidate.dashboard.profile.addProfilePicButton') }}
      </BaseButton>

      <BaseButton v-else severity="danger" class="w-full" @click="handleDelete">
        {{ $t('candidate.dashboard.profile.deleteProfilePicButton') }}
      </BaseButton>

      <BaseButton
        v-if="!candidateDetails?.cProfileVideo"
        class="w-full"
        severity="secondary"
        @click="recordProfileVideo"
        >{{ $t('candidate.dashboard.profile.recordProfileVideoButton') }}</BaseButton
      >

      <BaseButton v-else class="w-full" severity="danger" @click="handleDeleteProfileVideo">{{
        $t('candidate.dashboard.profile.deleteProfileVideoButton')
      }}</BaseButton>
    </div>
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
        :src="image"
        :stencilProps="{
          aspectRatio: 4 / 4,
        }"
      />
      <template #footer>
        <BaseButton @click="visible = false">{{ $t('global.buttons.cancel') }}</BaseButton>
        <BaseButton severity="secondary" @click="crop">{{ $t('global.buttons.save') }}</BaseButton>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Cropper, type TransformParams } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'
import 'vue-advanced-cropper/dist/theme.bubble.css'
import defaultImg from '~/assets/images/user/default-pic.png'

defineProps<{ profileImage?: string }>()

const { candidateDetails } = storeToRefs(useCandidateStore())
const { updateProfile, deleteProfilePicture, getDetails, deleteProfileVideo } = useCandidateStore()
const { t, locale } = useI18n()
const { confirm } = useConfirm()
const { isRecruiter } = storeToRefs(useAuthStore())
const { showError } = useMetruToast()
const fileInput = ref<HTMLInputElement>()
const cropperRef = ref<InstanceType<typeof Cropper>>()
const visible = ref(false)
const image = ref<FileReader['result']>()
const croppedImage = ref<File>()
const [isUploading, toggleUploading] = useToggle()

const selectImage = () => {
  if (isRecruiter.value) return
  fileInput.value?.click()
}

const defaultSize = ({ imageSize, visibleArea }: TransformParams) => {
  return {
    width: (visibleArea || imageSize).width,
    height: (visibleArea || imageSize).height,
  }
}

const openCropper = (e: Event) => {
  const target = e.target as HTMLInputElement
  const selectedImage = target.files?.[0]
  if (selectedImage) {
    const reader = new FileReader()
    reader.readAsDataURL(selectedImage)
    reader.onload = e => {
      image.value = e.target?.result
      visible.value = true
    }
  }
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

const handleUpload = async () => {
  if (!candidateDetails.value || !croppedImage.value) return
  if (!candidateDetails.value.careerStage) {
    console.log('HDHHDH')
    showError({ message: 'Please save career stage first' })
    return
  }
  toggleUploading(true)
  await updateProfile({ careerStage: candidateDetails.value.careerStage, cProfilePic: croppedImage.value })
  await getDetails({ disableLoader: true })
  toggleUploading(false)
}

const handleDelete = async () => {
  const { rejected } = await confirm({
    title: t('candidate.dashboard.profile.confirmPicDeleteTitle'),
    message: t('candidate.dashboard.profile.confirmPicDeleteMsg'),
  })
  if (rejected) return
  toggleUploading(true)
  await deleteProfilePicture()
  await getDetails({ disableLoader: true })
  toggleUploading(false)
}

const handleDeleteProfileVideo = async () => {
  const { rejected } = await confirm({
    title: t('candidate.dashboard.profile.confirmProfileVideoDeleteTitle'),
    message: t('candidate.dashboard.profile.confirmProfileVideoDeleteMsg'),
  })
  if (rejected) return
  toggleUploading(true)
  await deleteProfileVideo()
  await getDetails({ disableLoader: true })
  toggleUploading(false)
}

const recordProfileVideo = () => {
  const router = useRouter()
  const isProd = useIsProd()
  const env = isProd ? 'production' : 'development'
  const lang = locale.value
  const profileVideoUrls = {
    production_en: '/profile-video/5be03d2c455a5326555a5326',
    production_de: '/profile-video/5ada0a94b8390d10ff390d10',
    development_en: '/profile-video/652d8e4ebf6c1b2d596e1b2d',
    development_de: '/profile-video/652d9067bf6c1b2d736e1b2d',
  }
  router.push(profileVideoUrls[`${env}_${lang}` as keyof typeof profileVideoUrls])
}
</script>
