<template>
  <div
    class="relative flex h-[800px] flex-col items-center justify-center overflow-y-hidden rounded-md bg-[#e1e2e4] md:h-[1200px]"
    :class="[
      false ? '' : 'cursor-pointer bg-[url(@/assets/images/candidate/closeup/pdf-upload.svg)] bg-center bg-no-repeat',
    ]"
  >
    <div v-if="false">
      <div class="text-xl">Uploading PDF, Please wait...</div>
    </div>
    <BaseProgressSpinner pt:spinner:class="bg-secondary-400" v-if="false" />
    <i
      v-if="true"
      class="pi pi-times absolute right-4 top-4 text-2xl text-primary-500"
      v-tooltip="$t('Delete PDF')"
    ></i>
    <input type="file" ref="filePDF" class="hidden" accept="application/pdf" onchange="onPDFFileChange" />
  </div>
  <div class="mx-auto mt-9 block w-[150px] md:hidden">
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> VIDEOSCRIPT </BaseButton>
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> Buy Now </BaseButton>
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> Preview </BaseButton>
  </div>
</template>

<script setup lang="ts">
const { showError } = useMetruToast()
const filePDF = ref<HTMLInputElement | null>(null)

const onPDFFilechange = async (e: MouseEvent) => {
  const target = e.target as HTMLInputElement
  let file = target.files![0]
  if (file.size > 10 * 1024 * 1024 || file.type !== 'application/pdf') {
    showError({
      title: 'Error',
      message: 'file size error',
    })
  } else {
    // this.uploading = true
    // const formData = createFormData({
    //   candidateEmail: this.$data.$userEmail,
    //   metruPDF: file,
    //   candidateAccessible: true,
    //   metruAccessible: true
    // })
    // try {
    //   await this.candidateCloseupUpload(formData)
    //   this.$emit('change', formData)
    //   this.uploading = false
    //   this.showUploadSuccess()
    // } catch (e) {
    //   this.uploading = false
    //   console.log(e)
    // }
  }
}
</script>
