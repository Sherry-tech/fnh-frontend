<template>
  <div class="text-center text-surface-600">
    <h5 class="mb-4 text-2xl">{{ $t('global.buttons.upload') }}</h5>
    <h5 class="mb-4">{{ $t('candidate.dashboard.certificates.uploadMessage') }}</h5>
    <label
      ref="dropZoneRef"
      class="mb-4 flex w-full cursor-pointer flex-col items-center justify-center rounded-md border-surface-400 bg-surface-100 p-10 hover:border-2 hover:border-dotted"
      :class="{ 'border-2 border-dotted': isOverDropZone }"
      @dragover.prevent
    >
      <input
        type="file"
        name="file"
        multiple
        class="hidden"
        accept="application/pdf"
        @click="uploadDocClick"
        @change="uploadDocChange"
      />

      <div v-auto-animate class="mb-4 flex flex-row flex-wrap items-center justify-center gap-4">
        <div v-for="(file, index) in selectedFiles" :key="index" class="flex flex-col items-center">
          <BaseIcon v-if="loading" class="z-10 animate-spin text-xl text-primary-500 prime-spinner" />
          <BaseIcon v-else class="z-10 text-xl text-red-500 prime-times" @click.prevent="removeFile(file)" />
          <BaseIcon class="text-5xl prime-file-pdf" />
          <p>{{ file.name }}</p>
        </div>
      </div>
      <p class="mb-4">
        {{ $t('candidate.dashboard.certificates.uploadDragMessage') }}
      </p>
      <small class="block">
        {{ $t('candidate.dashboard.certificates.uploadfileSizeMessage') }}:
        <strong>5 MB</strong>
      </small>
      <small class="mb-4 block">
        {{ $t('candidate.dashboard.certificates.uploadFileType') }}:
        <strong>PDF</strong>
      </small>
    </label>

    <BaseButton type="button" severity="secondary" @click="handleUpload">
      {{ $t('global.buttons.upload') }}
    </BaseButton>
  </div>
</template>

<script setup lang="ts">
const { createDoc, getDetails, getDetailsById, candidateDetailsById } = useCandidateStore()
const { candidateDetails } = storeToRefs(useCandidateStore())

const { t } = useI18n()
const { showWarning } = useMetruToast()
const [loading, toggleLoading] = useToggle()
const { isRecruiter } = useAuthStore()
const route = useRoute('candidate-profile-id')
const { recruiterInfo } = storeToRefs(useRecruiterStore())

const selectedFiles = ref<File[]>([])

const dropZoneRef = ref<HTMLLabelElement>()

const { isOverDropZone } = useDropZone(dropZoneRef, {
  onDrop,
  dataTypes: ['application/pdf'],
})

function onDrop(files: File[] | null) {
  createFile(files)
}

const uploadDocClick = (e: Event) => {
  const target = e.target as HTMLInputElement
  target.value = ''
}
const uploadDocChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  createFile(files)
}

const checkDuplicate = (file: File) => {
  if (!candidateDetails.value?.canDocs.length) return
  const docs = candidateDetails.value?.canDocs
  let isDuplicate = false
  for (let i = 0; i < docs.length; i++) {
    if (docs[i].docType === file.name.replace('.pdf', '').replace(/\s/g, '')) {
      isDuplicate = true
      showWarning({
        message: t('candidate.dashboard.certificates.duplicateDocument'),
      })
      break
    }
  }
  return isDuplicate
}

const checkFormat = (file: File) => {
  if (file.type !== 'application/pdf') {
    showWarning({
      title: t('candidate.dashboard.certificates.wrongFormat'),
      message: t('candidate.dashboard.certificates.selectPdf'),
    })
    return true
  }
  return false
}

const checkFileSize = (file: File) => {
  if (file.size > 5 * 1024 * 1024) {
    showWarning({
      title: t('candidate.dashboard.certificates.largeFile'),
      message: t('candidate.dashboard.certificates.selectPdfMax5'),
    })
    return true
  }
  return false
}

const createFile = (files: File[] | FileList | null) => {
  if (!files) return
  for (let k = 0; k < files.length; k++) {
    if (checkDuplicate(files[k])) return
    if (checkFormat(files[k])) return
    if (checkFileSize(files[k])) return
    selectedFiles.value.push(files[k])
  }
}

const removeFile = (file: File) => {
  selectedFiles.value.splice(selectedFiles.value.indexOf(file), 1)
}

const emit = defineEmits<{
  close: [value: boolean]
}>()

const close = () => {
  emit('close', true)
}

const handleUpload = async () => {
  if (!selectedFiles.value.length) return
  const documentsToUpload = selectedFiles.value.map(async (file: File) => {
    const payload: any = {
      docType: file.name.replace('.pdf', '').replace(/\s/g, ''),
      documentfile: file,
    }
    if (isRecruiter) payload.candidateEmail = candidateDetailsById?.userEmail
    return await createDoc(payload)
  })
  try {
    toggleLoading(true)
    await Promise.all(documentsToUpload)
    if (isRecruiter) await getDetailsById(route.params.id, recruiterInfo.value?.corporateInfo.progressFlowEnabled)
    else await getDetails({ disableLoader: true })
    toggleLoading(false)
    close()
  } catch (e) {
    console.error(e)
  }
}
</script>
