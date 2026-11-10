<template>
  <div class="mb-6">
    <h4 class="mb-4 text-2xl">{{ $t(HEADER_LABELS[header]) }}</h4>
    <div v-if="isUploaded" class="flex h-60 flex-col items-center justify-center gap-4">
      <BaseIcon class="text-6xl italic text-secondary-500 prime-check-circle" />
      <h3 class="text-2xl font-normal">
        {{ $t('candidate.closeup.videoUploadedAlready') }}
      </h3>
    </div>
    <BaseTextarea
      v-if="!isUploaded"
      v-model="userInput"
      class="mb-2"
      name="input"
      type="text"
      rows="10"
      :disabled="disabled"
      :placeholder="$t('CU.videoScriptText')"
      @input="emitChange"
    />
    <div v-if="!isUploaded" class="flex justify-end">
      <BaseButton
        severity="secondary"
        class="leading-none"
        :disabled="!userInput || disabled"
        @click="testMediaAccess"
      >
        {{ $t('CU.startTeleprompter') }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  header: 'Cover letter' | 'CV' | 'Skills'
  text?: string
  isUploaded?: boolean
  disabled?: boolean
}>()

// `header` doubles as the script's id (teleprompter route, upload payload), so only its label is translated.
const HEADER_LABELS = { 'Cover letter': 'CU.coverLetter', CV: 'CU.cv', Skills: 'CU.skills' } as const

const userInput = ref('')
const { t } = useI18n()

const { showWarning, showSuccess } = useMetruToast()

const testMediaAccess = async () => {
  const isUserMediaAvailable = await checkMediaAccess()
  if (isUserMediaAvailable) {
    showSuccess({
      message: t('candidate.closeup.mediaGranted'),
    })
    emit('start', { header: props.header, text: userInput.value })
  } else {
    showWarning({
      title: t('candidate.closeup.mediaMissingTitle'),
      message: t('candidate.closeup.mediaMissingMessage'),
    })
  }
}

onMounted(() => {
  userInput.value = props.text || ''
  emitChange()
})

watch(
  () => props.text,
  newVal => {
    if (newVal !== userInput.value) {
      userInput.value = newVal || ''
      emitChange()
    }
  },
)

const emit = defineEmits<{
  change: [{[key: string]: string }]
  start: [{ header: 'Cover letter' | 'CV' | 'Skills'; text: string }]
}>()

const emitChange = () => emit('change', {[props.header]: userInput.value})
</script>
