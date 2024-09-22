<template>
  <div
    class="relative flex h-[800px] flex-col items-center justify-center overflow-y-auto rounded-md bg-[#e1e2e4] md:h-[1200px]"
    :class="[
      pdf ? '' : 'cursor-pointer bg-[url(@/assets/images/candidate/closeup/pdf-upload.svg)] bg-center bg-no-repeat',
    ]"
    @click="!pdf ? filePDF?.click() : null"
  >
    <div v-if="uploading">
      <div class="text-xl">Uploading PDF, Please wait...</div>
    </div>
    <BaseProgressSpinner pt:spinner:class="bg-secondary-400" v-if="uploading" />
    <i
      v-if="pdf"
      class="iconify absolute right-4 top-4 cursor-pointer text-2xl text-primary-500 prime-times"
      @click="deletePDF"
    />
    <input type="file" ref="filePDF" class="hidden" accept="application/pdf" @change="onPDFFileChange" />
    <div v-if="pdf">
      <div v-for="(page, index) in closeupPrivateDetails?.pages" :key="index" class="mb-4">
        <img :src="page" :alt="`closeup-image-${index + 1}`" />
      </div>
    </div>
  </div>
  <div class="mx-auto mt-9 block w-[150px] md:hidden">
    <BaseButton pt:root:class="w-full" size="small" class="mb-2"> Video Script </BaseButton>
    <BaseButton
      pt:root:class="w-full"
      size="small"
      class="mb-2"
      @click="navigateTo('/candidate/closeupShop/closeupBasic')"
    >
      Buy Now
    </BaseButton>
    <BaseButton
      pt:root:class="w-full"
      size="small"
      class="mb-2"
      :disabled="!closeupDetails?.metruPDF"
      @click="emit('togglePreview')"
    >
      Preview
    </BaseButton>
  </div>
</template>

<script setup lang="ts">
const { showError, showSuccess } = useMetruToast()
const candidateStore = useCandidateStore()
const { closeupDetails, closeupPrivateDetails } = storeToRefs(candidateStore)
const filePDF = ref<HTMLInputElement | null>(null)
const uploading = ref<boolean>(false)
const { CUdelete, upload } = useCloseupStore()
const auth = useAuthStore()
const deleting = ref<boolean>(false)
const { confirm } = useConfirm()
const emit = defineEmits(['handleChange', 'togglePreview'])

const pdf = computed(() => {
  return closeupDetails.value?.metruPDF
})

const onPDFFileChange: NonNullable<HTMLInputElement['onchange']> = async e => {
  try {
    const target = e.target as HTMLInputElement
    const file = target.files![0]
    if (file.size > 10 * 1024 * 1024 || file.type !== 'application/pdf') {
      showError({
        title: 'Error',
        message: 'file size error',
      })
    } else {
      uploading.value = true
      const data = {
        candidateEmail: auth.userEmail,
        metruPDF: file,
        candidateAccessible: true,
        metruAccessible: true,
      }
      await upload(data)
      uploading.value = false
      emit('handleChange')
      showSuccess({
        message: 'The file was successfully uploaded!',
      })
    }
  } catch (e) {
    uploading.value = false
    console.log(e)
  }
}

const deletePDF = async () => {
  try {
    const confirmResponse = await confirm({
      title: 'Delete pdf?',
      message: 'Are you sure you want to delete pdf?',
    })
    if (confirmResponse.rejected) return
    deleting.value = true
    const data = { candidateEmail: auth.userEmail, metruPDF: true }
    await CUdelete(data)
    deleting.value = false
    emit('handleChange')
  } catch (e) {
    console.log('e: ', e)
    deleting.value = false
  }
}
</script>
