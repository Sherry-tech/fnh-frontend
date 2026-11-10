<template>
  <div>
    <div class="group relative overflow-hidden rounded-lg border">
      <div class="absolute z-10 hidden h-full w-full backdrop-blur-sm group-hover:block" :class="{'!block': loading}">
        <div class="flex h-full items-center justify-evenly">
          <BaseIcon v-if="loading" class="prime-spinner animate-spin cursor-pointer text-4xl text-primary-500"/>
          <BaseIcon v-if="!loading" v-tooltip.top="$t('global.general.view')" class="cursor-pointer text-4xl text-primary-500 prime-eye" @click="toggleResendMailModal" />
          <BaseIcon v-if="!loading && isEditable" v-tooltip.top="$t('global.general.delete')" class="cursor-pointer text-4xl text-primary-500 prime-trash" @click="deletePdf" />
        </div>
        <BaseButton class="absolute bottom-0 left-0 w-full rounded-none" @click="downloadPdf"
          >{{ $t('global.general.download') }}<BaseIcon class="prime-download"
        /></BaseButton>
      </div>
      <VuePDF :page="1" :pdf="pdf" fit-parent />
      <div class="card flex justify-center">
        <BaseDialog
          v-model:visible="visible"
          class="w-screen md:w-1/2"
        >
          <div v-if="visible">
            <VuePDF v-for="page in pages" :key="page" :page="page" :pdf="pdf" fit-parent />
          </div>
        </BaseDialog>
      </div>
    </div>
    <p class="text-center text-surface-600">{{ document.docType }}</p>
  </div>
</template>

<script setup lang="ts">
import { VuePDF } from '@tato30/vue-pdf'
import * as PDFJS from 'pdfjs-dist'
import PDFWorker from 'pdfjs-dist/legacy/build/pdf.worker.min?url'
import type { CandidateDoc } from '~/ts/types/candidate.types'

const { deleteDoc, getDetails } = useCandidateStore()
const { t } = useI18n()
const { confirm } = useConfirm()
const [loading, toggleLoading] = useToggle()

PDFJS.GlobalWorkerOptions.workerSrc = PDFWorker

const props = defineProps<{
  isEditable: boolean
  document: CandidateDoc
}>()

const loadingTask = PDFJS.getDocument(props.document.docURL)
const pdf = ref(loadingTask)
const pages = ref(0)

loadingTask.promise.then(pdf => (pages.value = pdf.numPages))

const visible = ref(false)
const toggleResendMailModal = () => {
  visible.value = !visible.value
}

const downloadPdf = () => {
  window.location.href = props.document.docURL
}

const deletePdf = async () => {
  const confirmResponse = await confirm({
    title: t('candidate.dashboard.certificates.confirmCertDeleteTitle'),
    message: t('candidate.dashboard.certificates.confirmCertDeleteMsg'),
  })

  if (confirmResponse.rejected) return

  toggleLoading(true)
  await deleteDoc({
    id: props.document._id.$oid,
    docType: props.document.docType,
  })
  await getDetails()
  toggleLoading(false)
}

onUnmounted(() => loadingTask.destroy())
</script>
