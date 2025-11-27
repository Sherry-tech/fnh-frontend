<template>
  <div class="card flex justify-center">
    <BaseDialog v-model:visible="visible" @hide="handleHide" class="w-screen md:w-1/2">
      <template #header>
        <div class="flex w-full items-center justify-between">
          <h2 class="text-lg font-bold">
            {{ fileName }}
          </h2>
          <a :href="document" :download="fileName" class="p-dialog-header-icon p-link">
            <BaseIcon name="pi pi-download" />
          </a>
        </div>
      </template>
      <div v-if="visible" class="flex items-center justify-center">
        <img v-if="type === 'image'" :src="document" :alt="fileName" class="h-auto max-w-full" />
        <VuePDF v-else-if="type === 'pdf'" v-for="page in pages" :key="page" :page="page" :pdf="pdf" fit-parent />
        <div v-else class="text-center">
          <BaseIcon name="pi pi-file" style="font-size: 10rem" />
          <div class="mt-2">
            {{ fileName }}
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { VuePDF } from '@tato30/vue-pdf'
import * as PDFJS from 'pdfjs-dist'
import PDFWorker from 'pdfjs-dist/legacy/build/pdf.worker.min?url'

PDFJS.GlobalWorkerOptions.workerSrc = PDFWorker

const props = defineProps<{
  document: string
  type: string
  fileName: string
  visible: boolean
}>()

const pdf = ref()
const pages = ref(0)

watch(
  () => props.visible,
  newValue => {
    if (newValue && props.type === 'pdf') {
      const loadingTask = PDFJS.getDocument(props.document)
      pdf.value = loadingTask
      loadingTask.promise.then(pdf => (pages.value = pdf.numPages))
    }
  },
)

const emit = defineEmits(['toggleModal'])

const handleHide = () => {
  emit('toggleModal')
}
</script>
