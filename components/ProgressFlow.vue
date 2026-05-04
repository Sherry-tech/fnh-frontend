<template>
  <div>
    <div class="flex justify-end">
      <BaseButton
        v-if="!candidateView && hasForwardDoc"
        severity="secondary"
        @click="toggleForwardModal"
        label="Forward documents"
        class="mb-4"
      />
    </div>
    <BaseTable :columns="tableColumns" :tableData="availableFiles" :row-style="getRowClass">
      <template #name="{ data }">
        <div class="font-medium" :style="{ color: invertColor(rowColors[data.status] || '#ffffff') }">
          {{ data.name }}
        </div>
      </template>
      <template #options="{ data }">
        <div class="flex items-center justify-center gap-4">
          <template v-for="(option, index) in statusOptions[data.status]" :key="index.toString()">
            <img
              :src="icons[option]"
              :alt="option"
              class="cursor-pointer"
              @click="
                option === 'upload'
                  ? handleUpload(data)
                  : option === 'view'
                    ? handleView(data.docUrl, data)
                    : option === 'download'
                      ? handleDownload(data.name, data.docUrl, data)
                      : option === 'delete'
                        ? handleDelete(data.id, data)
                        : undefined
              "
            />
          </template>
        </div>
      </template>
      <template #status="{ data }">
        <PrimeSelect
          name="status"
          :options="getAvailableOptions(data.status)"
          :searchable="false"
          v-if="!candidateView"
          pt:root="w-48"
          option-label="label"
          option-value="value"
          :disabled="['denied', 'urgent', 'forward', 'forwarded'].includes(data.status)"
          @update:model-value="(val: string) => handleStatusChange(val, data)"
        >
          <template #value="slotProps">
            <div v-if="slotProps.value">
              <div>{{ $t(slotProps.value) }}</div>
            </div>
            <span v-else>{{ $t(data.status) }}</span>
          </template>
        </PrimeSelect>
        <div v-else :style="{ color: invertColor(rowColors[data.status] || '#ffffff') }">
          {{ $t(data.status) }}
        </div>
      </template>
    </BaseTable>

    <BaseDialog v-model:visible="pdfViewerVisible" class="w-screen md:w-1/2" @hide="resetPdfPreview">
      <div v-if="pdfLoading" class="flex min-h-40 items-center justify-center">
        <BaseIcon class="prime-spinner animate-spin text-4xl text-primary-500" />
      </div>
      <div v-else-if="pdfError" class="py-8 text-center text-surface-600">
        {{ pdfError }}
      </div>
      <div v-else-if="pdfViewerVisible">
        <VuePDF v-for="page in pdfPages" :key="page" :page="page" :pdf="pdf" fit-parent />
      </div>
    </BaseDialog>

    <BaseDialog v-model:visible="showUploadModal" class="w-screen md:w-1/3">
      <div class="flex flex-col items-center justify-center gap-4">
        <div class="flex w-full items-center justify-between">
          <span v-if="uploadFile" class="flex items-center font-medium">
            {{ uploadFile.name }}
            <BaseIcon class="prime cursor-pointer prime-times" @click="uploadFile = undefined" />
          </span>
          <span v-else>No file selected</span>
        </div>
        <label class="w-full cursor-pointer rounded-lg border-2 border-dashed p-4 text-center">
          <input type="file" class="hidden" name="file" @change="uploadDocChange" accept="application/pdf" />
          <p>Click here to select file</p>
        </label>
        <small> Maximum file size: <strong>5 MB</strong> </small>
        <small> File Types: <strong>PDF</strong> </small>
        <BaseButton
          :label="isUploading ? 'Uploading...' : 'Upload'"
          :loading="isUploading"
          @click="uploadDesignatorFile"
          :disabled="!uploadFile"
        />
      </div>
    </BaseDialog>

    <PFForwardDocument
      :visible="forwardModalOpen"
      :docs="getDocsToForward()"
      :candidate-email="candidateDetails.userEmail"
      @close="toggleForwardModal"
      @update-docs="updateDocsToForwarded"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCandidateStore } from '~/stores/candidateStore'
import { usePFStore } from '~/stores/PFStore'
import invert from 'invert-color'
import { VuePDF } from '@tato30/vue-pdf'
import * as PDFJS from 'pdfjs-dist'
import PDFWorker from 'pdfjs-dist/legacy/build/pdf.worker.min?url'
import type { CandidateDetailsByIdResponse, CandidateDetailsResponse, PFFiles } from '~/ts/types/candidate.types'

PDFJS.GlobalWorkerOptions.workerSrc = PDFWorker

const props = defineProps<{
  candidateView: boolean
  candidateDetails: CandidateDetailsByIdResponse | CandidateDetailsResponse
}>()

const candidateStore = useCandidateStore()
const { PFFiles } = storeToRefs(candidateStore)
const pfStore = usePFStore()
const { showSuccess, showError, showInfo } = useMetruToast()
const route = useRoute('candidate-profile-id')
const pdfViewerVisible = ref(false)
const pdf = ref()
const pdfPages = ref(0)
const pdfLoading = ref(false)
const pdfError = ref('')
const pdfObjectUrl = ref('')
const showUploadModal = ref(false)
const uploadFile = ref<File>()
const currentFile = ref<PFFiles>()
const isUploading = ref(false)
const forwardModalOpen = ref(false)

const hasForwardDoc = computed(() => {
  if (!Array.isArray(PFFiles.value)) return false
  return PFFiles.value.some(x => x.status === 'forward')
})

const getDocsToForward = () => {
  return PFFiles.value.filter(x => x.status === 'forward')
}

const toggleForwardModal = () => {
  console.log('dsdsdd')
  forwardModalOpen.value = !forwardModalOpen.value
}

const updateDocsToForwarded = (docsIds: string[]) => {
  PFFiles.value.forEach(file => {
    if (docsIds.includes(file.id)) {
      file.status = 'forwarded'
    }
  })
}

const availableFiles = computed(() => {
  if (props.candidateView) return PFFiles.value.filter(file => file.status !== 'not-required')
  else return PFFiles.value
})

const { t } = useI18n()

const tableColumns = computed(() => [
  { field: 'name', header: t('Documents'), template: true },
  { field: 'options', header: t('Options'), template: true },
  { field: 'status', header: t('Status'), template: true },
])

const rowColors: Record<string, string> = {
  denied: '#d5234b',
  urgent: '#d5234b',
  'not-required': '#e1e2e4',
  accepted: '#35a49d',
  new: '#FABC60',
  missing: '#ffffff',
  forwarded: '#156184',
  forward: '#156184',
}

const invertColor = (color: string) => {
  return invert(color, true)
}

const icons: Record<string, string> = {
  upload: '/progressFlow/upload.svg',
  download: '/progressFlow/download.svg',
  view: '/progressFlow/view.svg',
  delete: '/progressFlow/delete.svg',
}

const statusOptions: Record<string, string[]> = {
  missing: ['upload'],
  new: ['view', 'download', 'delete'],
  forwarded: ['view', 'download'],
  denied: ['view', 'download', 'delete'],
  forward: ['view', 'download', 'delete'],
  'not-required': [],
  urgent: ['upload'],
  accepted: ['view', 'download'],
}

const getRowClass = (item: PFFiles) => {
  return { backgroundColor: rowColors[item.status] }
}

const getAvailableOptions = (status: string) => {
  switch (status) {
    case 'not-required':
      return [{ label: t('missing'), value: 'missing' }]
    case 'missing':
      return [
        { label: t('not-required'), value: 'not-required' },
        { label: t('urgent'), value: 'urgent' },
      ]
    case 'new':
      return [
        { label: t('denied'), value: 'denied' },
        { label: t('accepted'), value: 'accepted' },
        { label: t('not-required'), value: 'not-required' },
      ]
    case 'accepted':
      return [{ label: t('forward'), value: 'forward' }]
    default:
      return []
  }
}

const handleUpload = async (item: PFFiles) => {
  if (await checkAndUpdate(item)) return
  currentFile.value = { ...item }
  showUploadModal.value = true
}

const updatePF = async () => {
  try {
    if (props.candidateView) await candidateStore.getDetails()
    else await candidateStore.getDetailsById(route.params.id, true)
  } catch (e) {
    console.error(e)
  }
}

const uploadDocChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !currentFile.value) return

  const newFile = new File([file], `${currentFile.value.name}.pdf`, { type: file.type })
  checkfile(newFile)
  target.value = ''
}

const checkfile = (file: File) => {
  const correctFile = file.type === 'application/pdf' && file.size < 5 * 1024 * 1024
  if (!correctFile) {
    showError({ message: 'Select a .pdf file with max size 5 mb' })
    return
  }
  uploadFile.value = file
}

const uploadDesignatorFile = async () => {
  if (!currentFile.value) return

  try {
    isUploading.value = true
    const data = new FormData()
    data.append('pfId', currentFile.value.id)
    data.append('candidateEmail', props.candidateDetails?.userEmail || '')
    if (uploadFile.value) {
      data.append('pfFile', uploadFile.value)
    }
    await pfStore.uploadPFFile(data)
    await updatePF()
    await handleStatusChange('new', currentFile.value)
    isUploading.value = false
    showUploadModal.value = false
    showSuccess({ message: 'File uploaded successfully!' })
  } catch (error) {
    console.log('error: ', error)
  }
}

const checkAndUpdate = async (item: PFFiles) => {
  const oldStatus = item.status
  const oldDocUrl = item.docUrl

  await updatePF()

  const newItem = PFFiles.value.find(file => file.id === item.id)

  if (!newItem || newItem.status !== oldStatus || newItem.docUrl !== oldDocUrl) {
    showInfo({
      title: 'Change Detected',
      message: 'This item has been updated. Please try again.',
    })
    return true
  }
  return false
}

const resetPdfPreview = () => {
  pdf.value?.destroy?.()
  pdf.value = undefined
  pdfPages.value = 0
  pdfLoading.value = false
  pdfError.value = ''
  if (pdfObjectUrl.value) {
    URL.revokeObjectURL(pdfObjectUrl.value)
    pdfObjectUrl.value = ''
  }
}

const handleView = async (docUrl: string, item: PFFiles) => {
  if (await checkAndUpdate(item)) return

  resetPdfPreview()
  pdfViewerVisible.value = true
  pdfLoading.value = true

  try {
    const res = await fetch(docUrl)
    if (!res.ok) throw new Error(`Failed to load document: ${res.status}`)

    const blob = await res.blob()
    const pdfBlob = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' })
    pdfObjectUrl.value = URL.createObjectURL(pdfBlob)

    const loadingTask = PDFJS.getDocument(pdfObjectUrl.value)
    pdf.value = loadingTask
    const loadedPdf = await loadingTask.promise
    pdfPages.value = loadedPdf.numPages
  } catch (error) {
    console.error('Error previewing file:', error)
    pdfError.value = 'Document preview failed.'
    showError({ message: 'Document preview failed.' })
  } finally {
    pdfLoading.value = false
  }
}

const handleDownload = async (fileName: string, url: string, item: PFFiles) => {
  if (await checkAndUpdate(item)) return
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    const link = document.createElement('a')
    const newFile = new Blob([blob], { type: 'application/pdf' })
    link.download = fileName
    link.href = window.URL.createObjectURL(newFile)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (error) {
    console.error('Error downloading file:', error)
    showError({ message: 'File download failed.' })
  }
}

const handleDelete = async (id: string, item: PFFiles) => {
  if (await checkAndUpdate(item)) return
  await pfStore.deleteDocPF({ pfId: id, candidateEmail: props.candidateDetails.userEmail })
  await handleStatusChange('missing', { ...item, id })
  await updatePF()
  showSuccess({ message: 'File deleted successfully!' })
}

const handleStatusChange = async (val: string, item: PFFiles) => {
  if (props.candidateView) return
  await pfStore.updateStatusPF({
    pfId: item.id,
    candidateEmail: props.candidateDetails!.userEmail,
    pfStatus: val,
  })
  await updatePF()
}

onBeforeUnmount(resetPdfPreview)
</script>
