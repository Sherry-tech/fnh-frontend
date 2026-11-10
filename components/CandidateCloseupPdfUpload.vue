<template>
  <div
    class="relative flex h-[800px] flex-col items-center justify-center overflow-y-auto rounded-md bg-surface-100 md:h-[1300px]"
    :class="[
      pdf || uploading
        ? ''
        : 'cursor-pointer bg-[url(@/assets/images/candidate/closeup/pdf-upload.svg)] bg-center bg-no-repeat',
    ]"
    @click="!pdf && !uploading ? filePDF?.click() : null"
  >
    <div v-if="uploading">
      <div class="text-xl">{{ $t('candidate.closeup.uploadingPdf') }}</div>
    </div>
    <BaseProgressSpinner v-if="uploading" pt:spinner:class="bg-secondary-400" />
    <BaseIcon
      v-if="pdf"
      class="absolute right-4 top-4 z-10 cursor-pointer text-2xl text-primary-500 prime-times"
      @click="deletePDF"
    />
    <input
      ref="filePDF"
      type="file"
      class="hidden"
      accept="application/pdf"
      @click="handleClick"
      @change="onPDFFileChange"
    />
    <div v-if="pdf" class="relative overflow-scroll rounded-lg border" :class="[deleting ? 'blur-sm' : '']">
      <img
        v-for="(page, index) in closeupPrivateDetails?.pages"
        :key="index"
        class="mb-4"
        :src="page"
        :alt="`closeup-image-${index + 1}`"
      />
    </div>
  </div>
  <div class="mx-auto mt-6 flex max-w-72 flex-col items-center justify-center md:hidden">
    <NuxtLink :to="'/candidate/closeup/teleprompter'" class="w-full">
      <BaseButton size="small" severity="secondary" class="mb-2 w-full uppercase">
        {{ $t('candidate.closeup.videoScript') }}
      </BaseButton>
    </NuxtLink>
    <NuxtLink :to="'/candidate/closeupShop/closeupBasic'" class="w-full">
      <BaseButton
        class="mb-2 w-full leading-none"
        :disabled="!!closeupDetails?.closeUpEnrollType && closeupDetails?.closeUpEnrollType !== 'Free'"
      >
        {{ $t('CU.buyNow') }}
      </BaseButton>
    </NuxtLink>
    <BaseButton
      severity="secondary"
      class="mb-2 w-full leading-none"
      :disabled="!closeupDetails?.metruPDF"
      @click="emit('togglePreview')"
    >
      {{ $t('CU.preview') }}
    </BaseButton>
  </div>
</template>

<script setup lang="ts">
import { useCloseupStore } from '~/stores/closeupStore'
import { useCandidateStore } from '~/stores/candidateStore'
import { useAuthStore } from '~/stores/authStore'

const { showWarning, showSuccess } = useMetruToast()
const { t } = useI18n()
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

const handleClick = (event: MouseEvent) => {
  const target = event.target as HTMLInputElement
  target.value = ''
}

const onPDFFileChange = async (event: Event) => {
  try {
    const target = event.target as HTMLInputElement

    const file = target.files![0]
    if (file.size > 10 * 1024 * 1024 || file.type !== 'application/pdf') {
      showWarning({
        title: t('global.toasts.error'),
        message: t('candidate.closeup.pdfRequirements'),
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
        message: t('candidate.closeup.uploadSuccess'),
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
      title: t('candidate.closeup.deletePdfTitle'),
      message: t('candidate.closeup.deletePdfMessage'),
    })
    if (confirmResponse.rejected) return
    deleting.value = true
    const data = { candidateEmail: auth.userEmail, metruPDF: true }
    await CUdelete(data)
    emit('handleChange')
    deleting.value = false
  } catch (e) {
    console.log('e: ', e)
    deleting.value = false
  }
}
</script>
