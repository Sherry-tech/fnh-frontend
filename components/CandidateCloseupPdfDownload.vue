<template>
  <div v-if="closeup" class="closeup-container">
    <!-- <BaseButton @click="downloadPDF">Download</BaseButton> -->
    <div class="h-0 w-0 overflow-hidden">
      <div ref="html">
        <div
          v-for="(page, index) in closeup.pages"
          :key="index"
          :class="`page page${index + 1}`"
          class="relative mx-auto h-[1121px] w-[794px]"
        >
          <img :src="page" :alt="`closeup-image-${index + 1}`" class="h-[1121px] w-[794px]" >
          <div v-if="getRelevantVideoLink(index + 1)">
            <BaseQRCode v-if="getRelevantVideoLink(index + 1)" :url="getRelevantVideoLink(index + 1)" class="qr-code" />
            <div v-else class="qr-code">
              <img :src="candidateDetails?.cProfilePic" >
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-expect-error We don't have any ts support version for html2pdf at this point.
import html2pdf from 'html2pdf.js'

const { closeupPrivateDetails: closeup, candidateDetails } = storeToRefs(useCandidateStore())

const html = ref<HTMLElement>()

const opt = {
  filename: 'closeup.pdf',
  image: { type: 'jpeg', quality: 0.98 },
  html2canvas: { scale: 1.5, useCORS: true },
  jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
}

const emit = defineEmits<{
  pdfGenerated: [value: boolean]
}>()

const downloadPDF = async () => {
  if (html.value) html2pdf().set(opt).from(html.value).save().then(() => {
    emit('pdfGenerated', true)
  })
}

const getRelevantVideoLink = (index: number) => {
  if (closeup.value?.metruVideoCoverLetterPage === index) return closeup.value.metruVideoCoverLetter
  if (closeup.value?.metruVideoCVPage === index) return closeup.value.metruVideoCV
  if (closeup.value?.metruVideoSkillsPage === index) return closeup.value.metruVideoSkills
}

defineExpose({
  downloadPDF
})
// This code also works but the generated PDF is huge in size so we can work on this later.
// import jsPDF from 'jspdf'
// const download = async () => {
//   const pdf = new jsPDF({
//     unit: 'px',
//     format: [794, 1122],
//     compress: true
//   })
//   if (html.value)
//     pdf.html(html.value, {
//       callback: function (doc) {
//         console.log(doc)
//         doc.save()
//       },
//     })
//   // console.log('PDF Generated...')
// }

// const qrcode = useQRCode('www.google.come', {
//   errorCorrectionLevel: 'H',
//   margin: 3,
// })

</script>

<style lang="scss" scoped>
.page {
  &:not(:empty) {
    padding: 0;
  }
  .qr-code {
    @apply absolute left-[14.25%] top-[32.2%] -translate-x-1/2 w-[188px] h-[330px]
  }

  &.page1 {
    .qr-code {
      @apply left-1/2 -translate-x-1/2 top-[30%] w-[320px] h-[185px]
    }
  }
}
</style>
