<template>
  <div v-auto-animate>
    <input ref="fileInput" type="file" class="hidden" :accept="acceptType" @change="onFileChange" />

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="item in videoItems" :key="item.key" class="rounded-lg border p-4">
        <div v-if="!candidateCloseup[item.key]" class="flex flex-col items-center gap-3">
          <BaseIcon
            class="cursor-pointer text-4xl text-secondary-500 prime-video"
            @click="triggerUpload({ kind: 'video', item })"
          />
          <p class="text-center text-sm">{{ item.uploadLabel }}</p>
          <PrimeSelect v-model="item.page.value" :options="pageNumbers" class="w-full" size="small" />
        </div>
        <div v-else class="flex flex-col items-center gap-3">
          <div class="flex items-center gap-3">
            <a :href="candidateCloseup[item.key]" target="_blank">
              <BaseIcon class="text-2xl text-secondary-500 prime-download" />
            </a>
            <BaseIcon
              class="cursor-pointer text-2xl text-red-400 prime-times"
              @click="deleteDoc({ candidateEmail, [item.formKey]: true })"
            />
          </div>
          <p class="text-center text-sm">{{ item.label }}</p>
          <BaseButton size="small" outlined @click="copyToClipboard(candidateCloseup[item.key])">
            {{ $t('admin.getVideoLink') }}
          </BaseButton>
        </div>
      </div>

      <div class="rounded-lg border p-4">
        <div v-if="!candidateCloseup.metruPDF" class="flex flex-col items-center gap-3">
          <BaseIcon
            class="cursor-pointer text-4xl text-secondary-500 prime-upload"
            @click="triggerUpload({ kind: 'pdf' })"
          />
          <p class="text-center text-sm">{{ $t('admin.uploadCloseupPdf') }}</p>
        </div>
        <div v-else class="flex flex-col items-center gap-3">
          <div class="flex items-center gap-3">
            <a :href="candidateCloseup.metruPDF" target="_blank">
              <BaseIcon class="text-2xl text-secondary-500 prime-download" />
            </a>
            <BaseIcon
              class="cursor-pointer text-2xl text-red-400 prime-times"
              @click="deleteDoc({ candidateEmail, metruPDF: true })"
            />
          </div>
          <p class="text-center text-sm">{{ $t('admin.pdf') }}</p>
          <BaseButton size="small" outlined @click="copyToClipboard(candidateCloseup.metruPDF)">
            {{ $t('admin.getPdfLink') }}
          </BaseButton>
        </div>
      </div>
    </div>

    <div class="mt-6">
      <h5 class="mb-3 font-semibold">{{ $t('admin.closeupPages') }}</h5>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="index in 8" :key="index" class="flex items-center justify-between rounded-lg border p-3">
          <span class="text-sm">{{ $t('admin.closeupPage') }} {{ index }}</span>
          <div v-if="candidateCloseup.pages && candidateCloseup.pages[`page${index}`]" class="flex items-center gap-2">
            <a :href="candidateCloseup.pages[`page${index}`]" target="_blank">
              <BaseIcon class="text-secondary-500 prime-download" />
            </a>
            <BaseIcon class="cursor-pointer text-red-400 prime-times" @click="deleteIndividualPage(index)" />
          </div>
          <BaseIcon
            v-else
            class="cursor-pointer text-secondary-500 prime-upload"
            @click="triggerUpload({ kind: 'page', index })"
          />
        </div>
      </div>
    </div>

    <div class="mt-6 flex flex-wrap justify-end gap-3">
      <BaseButton :disabled="!candidateCloseup.upgradeReq || busy" :loading="busy" @click="handleCUUpgrade">
        {{ $t('admin.upgrade') }}
      </BaseButton>
      <BaseButton severity="secondary" @click="copyToClipboard(closeupURL)">
        {{ $t('admin.copyCloseupUrl') }}
      </BaseButton>
      <BaseButton outlined @click="$emit('closePopup')">{{ $t('admin.close') }}</BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdminCloseupCandidateRow } from '~/ts/types/admin.types'

const props = defineProps<{
  candidateEmail: string
  candidateCloseup: AdminCloseupCandidateRow
}>()

const emit = defineEmits<{
  getCandidates: []
  closePopup: []
}>()

const adminStore = useAdminStore()
const { showSuccess, showWarning } = useMetruToast()
const { confirm } = useConfirm()
const { t } = useI18n()

const MAX_FILE_SIZE = 50 * 1024 * 1024
const busy = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const pageNumbers = Array(8)
  .fill(0)
  .map((_, i) => i + 1)

type VideoItem = {
  key: 'metruCoverLetter' | 'metruCV' | 'metruSkills'
  formKey: string
  pageFormKey: string
  label: string
  uploadLabel: string
  page: Ref<number>
}

const videoItems: VideoItem[] = [
  {
    key: 'metruCoverLetter',
    formKey: 'metruVideoCoverLetter',
    pageFormKey: 'metruVideoCoverLetterPage',
    label: t('admin.videoCoverLetter'),
    uploadLabel: t('admin.uploadVideoCoverLetter'),
    page: ref(1),
  },
  {
    key: 'metruCV',
    formKey: 'metruVideoCV',
    pageFormKey: 'metruVideoCVPage',
    label: t('admin.videoCv'),
    uploadLabel: t('admin.uploadVideoCv'),
    page: ref(2),
  },
  {
    key: 'metruSkills',
    formKey: 'metruVideoSkills',
    pageFormKey: 'metruVideoSkillsPage',
    label: t('admin.videoSkills'),
    uploadLabel: t('admin.uploadVideoSkills'),
    page: ref(3),
  },
]

type UploadTarget = { kind: 'video'; item: VideoItem } | { kind: 'pdf' } | { kind: 'page'; index: number }

const pendingTarget = ref<UploadTarget | null>(null)

const acceptType = computed(() => {
  if (pendingTarget.value?.kind === 'video') return 'video/mp4, video/quicktime'
  if (pendingTarget.value?.kind === 'pdf') return 'application/pdf'
  return 'image/*'
})

const closeupURL = computed(() => `${window.location.origin}/closeup/${props.candidateCloseup.candidateId}`)

const triggerUpload = async (target: UploadTarget) => {
  pendingTarget.value = target
  await nextTick()
  if (fileInput.value) {
    fileInput.value.value = ''
    fileInput.value.click()
  }
}

const onFileChange = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  const target = pendingTarget.value
  if (!file || !target) return
  if (file.size > MAX_FILE_SIZE) {
    showWarning({ message: t('admin.fileSizeError') })
    return
  }

  const formData = new FormData()
  formData.append('candidateEmail', props.candidateEmail)

  busy.value = true
  try {
    if (target.kind === 'video') {
      formData.append(target.item.formKey, file)
      formData.append(target.item.pageFormKey, String(target.item.page.value))
      await adminStore.closeupUpload(formData)
    } else if (target.kind === 'pdf') {
      formData.append('metruPDF', file)
      await adminStore.closeupUpload(formData)
    } else {
      formData.append(`page${target.index}`, file)
      await adminStore.closeupUploadSinglePage(formData)
    }
    showSuccess({ message: t('admin.fileUploaded') })
    emit('getCandidates')
  } finally {
    busy.value = false
  }
}

const deleteDoc = async (payload: Record<string, unknown>) => {
  const response = await confirm({ title: t('admin.deleteFile'), message: t('admin.deleteFileConfirm') })
  if (!response.accepted) return
  busy.value = true
  try {
    await adminStore.closeupDelete(payload)
    showSuccess({ message: t('admin.fileDeleted') })
    emit('getCandidates')
  } finally {
    busy.value = false
  }
}

const deleteIndividualPage = async (index: number) => {
  const response = await confirm({ title: t('admin.deleteFile'), message: t('admin.deleteFileConfirm') })
  if (!response.accepted) return
  busy.value = true
  try {
    await adminStore.closeupDeleteSinglePage({ candidateEmail: props.candidateEmail, [`page${index}`]: true })
    showSuccess({ message: t('admin.fileDeleted') })
    emit('getCandidates')
  } finally {
    busy.value = false
  }
}

const handleCUUpgrade = async () => {
  const response = await confirm({
    title: t('admin.finishUpgradeTitle'),
    message: t('admin.finishUpgradeText'),
  })
  if (!response.accepted) return
  busy.value = true
  try {
    await adminStore.upgradeCloseup({ upgradeDone: true, candidateEmail: props.candidateEmail })
    showSuccess({ message: t('admin.closeupUpgraded') })
    emit('getCandidates')
  } finally {
    busy.value = false
  }
}

const copyToClipboard = async (text: string) => {
  await navigator.clipboard.writeText(text)
  showSuccess({ message: t('admin.copied') })
}
</script>
