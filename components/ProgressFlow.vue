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
              <div>{{ slotProps.value }}</div>
            </div>
            <span v-else>{{ data.status }}</span>
          </template>
        </PrimeSelect>
        <div v-else :style="{ color: invertColor(rowColors[data.status] || '#ffffff') }">
          {{ data.status }}
        </div>
      </template>
    </BaseTable>

    <BaseDialog v-model:visible="pdfViewerVisible" class="w-screen md:w-1/2">
      <div v-if="pdfViewerVisible">
        <VuePDF v-for="page in pdfPages" :key="page" :page="page" :pdf="pdf" fit-parent />
      </div>
    </BaseDialog>

    <BaseDialog v-model:visible="showUploadModal" class="w-screen md:w-1/3">
      <template #header>
        <h3 class="text-2xl font-medium">Upload</h3>
      </template>
      <div class="flex flex-col items-center justify-center gap-4">
        <div class="flex w-full items-center justify-between">
          <span v-if="uploadFile" class="font-medium">
            {{ uploadFile.name }}
            <i class="fa fa-times remove-file" @click="uploadFile = undefined"></i>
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
import type { CandidateDetailsByIdResponse, CandidateDetailsResponse } from '~/ts/types/candidate.types'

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
const showUploadModal = ref(false)
const uploadFile = ref<File>()
const currentFile = ref()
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

const tableColumns = [
  { field: 'name', header: 'Documents', template: true },
  { field: 'options', header: 'Options', template: true },
  { field: 'status', header: 'Status', template: true },
]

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

const getRowClass = (item: any) => {
  return { backgroundColor: rowColors[item.status] }
}

const getAvailableOptions = (status: string) => {
  switch (status) {
    case 'not-required':
      return [{ label: 'missing', value: 'missing' }]
    case 'missing':
      return [
        { label: 'not-required', value: 'not-required' },
        { label: 'urgent', value: 'urgent' },
      ]
    case 'new':
      return [
        { label: 'denied', value: 'denied' },
        { label: 'accepted', value: 'accepted' },
        { label: 'not-required', value: 'not-required' },
      ]
    case 'accepted':
      return [{ label: 'forward', value: 'forward' }]
    default:
      return []
  }
}

const handleUpload = async (item: any) => {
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
  if (!file) return

  const newFile = new File([file], `${currentFile.value.name}.pdf`, { type: file.type })
  checkfile(newFile)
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

const checkAndUpdate = async (item: any) => {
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

const handleView = (docUrl: string, item: any) => {
  const loadingTask = PDFJS.getDocument(docUrl)
  pdf.value = loadingTask
  loadingTask.promise.then(pdf => (pdfPages.value = pdf.numPages))
  pdfViewerVisible.value = true
  console.log('view', docUrl, item)
}

const handleDownload = async (fileName: string, url: string, item: any) => {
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

const handleDelete = async (id: string, item: any) => {
  if (await checkAndUpdate(item)) return
  await pfStore.deleteDocPF({ pfId: id, candidateEmail: props.candidateDetails.userEmail })
  await handleStatusChange('missing', { ...item, id })
  await updatePF()
  showSuccess({ message: 'File deleted successfully!' })
}

const handleStatusChange = async (val: string, item: any) => {
  if (val !== 'missing') {
    if (await checkAndUpdate(item)) return
  }
  if (props.candidateView) return
  await pfStore.updateStatusPF({
    pfId: item.id,
    candidateEmail: props.candidateDetails!.userEmail,
    pfStatus: val,
  })
  await updatePF()
}
</script>
