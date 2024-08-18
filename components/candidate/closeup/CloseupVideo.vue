<template>
  <div>
    <div class="relative mx-auto my-10 overflow-hidden rounded">
      <div
        v-if="false"
        class="z-100 absolute flex h-full w-full flex-col items-center justify-center bg-[#444444] text-white opacity-85"
      >
        <div class="text-xl font-medium">Upgrading...</div>
        <div>We are working on your videos</div>
      </div>

      <div v-if="false" class="absolute flex h-full w-full items-center justify-center">
        <BaseProgressSpinner />
      </div>

      <div
        v-if="!videoLink"
        class="flex h-[200px] w-[225px] cursor-pointer items-center justify-center bg-[#e1e2e4] pb-5 pt-10"
      >
        <div class="p-3 text-[#979797]" @click="inputRef?.click()">
          <img class="videoIcon mx-auto" src="@/assets/images/candidate/closeup/videoIcon.png" alt="videoIcon" />
          <p class="mx-auto mt-[2px] text-center">Upload your video or record it in the metru app</p>
        </div>
        <input type="file" ref="inputRef" class="hidden" @change="onFileChange" accept="video/mp4, video/quicktime" />
        <video ref="videoPlayer" class="hidden"></video>
      </div>

      <div
        v-else
        class="relative flex h-[160px] flex-col items-end bg-cover bg-center"
        :class="[`bg-url-[${candidateProfilePicture}]`]"
      >
        <BaseVideoPlayer :videoUrl="videoLink" showDownload :isVideoProcessing="false" />
        <i class="pi pi-times absolute right-2 top-2 text-primary-500" />
      </div>

      <div class="flex items-center justify-between bg-secondary-500 text-white">
        <div class="m-1 text-[16px]">
          {{ videoName }}
        </div>
        <div class="mr-1 flex items-center" v-if="videoName !== 'Cover Letter'">
          <BaseSelect
            pt:root:class="border-0 bg-transparent"
            pt:dropdown:class="text-white"
            name="pageNumber"
            :options="[{ label: '1', value: '1' }]"
            :loading="false"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { upload, CUdelete } = useCloseupStore()
const props = defineProps<{
  videoLink: string
  videoName: string
  email: string
  candidateProfilePicture: string
  page: number
  closeup: Object
}>()

const onFileChange: NonNullable<HTMLInputElement['onchange']> = async event => {
  const target = event.target as HTMLInputElement
  let file = target.files![0]
  let resolution = await videoResolution(file)
  if (
    resolution > 720 ||
    file.size > 100 * 1024 * 1024 ||
    (file.type !== 'video/mp4' && file.type !== 'video/quicktime')
  ) {
    //file error
    return
  }
  const data = {
    candidateEmail: props.email,
    candidateAccessible: true,
    metruAccessible: true,
    [`metruVideo${props.videoName}`]: file,
    [`metruVideo${props.videoName}Page`]: props.page,
  }
  await upload(data)
  //sucess
}

const videoResolution = (file: File) => {
  return new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file)
    videoPlayer.value!.src = url
    videoPlayer.value!.addEventListener('loadedmetadata', function () {
      let width = (this as HTMLVideoElement).videoWidth
      let height = (this as HTMLVideoElement).videoHeight
      width > height ? resolve(height) : resolve(width)
    })
  })
}

const inputRef = ref<HTMLInputElement | null>(null)
const videoPlayer = ref<HTMLMediaElement | null>(null)
</script>
