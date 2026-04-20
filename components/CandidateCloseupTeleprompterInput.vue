<template>
  <div class="mb-6">
    <h4 class="mb-4 text-2xl">{{ $t(`${header}`) }}</h4>
    <div v-if="isUploaded" class="flex h-60 flex-col items-center justify-center gap-4">
      <BaseIcon class="text-6xl italic text-secondary-500 prime-check-circle" />
      <h3 class="text-2xl font-normal">
        {{ $t('Video uploaded already. To record a new one, remove video from dashboard.') }}
      </h3>
    </div>
    <BaseTextarea
      v-if="!isUploaded"
      v-model="userInput"
      class="mb-2"
      name="input"
      type="text"
      rows="10"
      :placeholder="$t('Text for your videoscript - type or paste')"
      @input="emitChange"
    />
    <div v-if="!isUploaded" class="flex justify-end">
      <BaseButton severity="secondary" class="leading-none" :disabled="!userInput" @click="testMediaAccess">
        {{ $t('Start Teleprompter') }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  header: 'Cover letter' | 'CV' | 'Skills'
  text?: string
  isUploaded?: boolean
}>()

const userInput = ref('')

const closeupStore = useCloseupStore()
const { candidateInfo } = storeToRefs(useCandidateStore())

const { showWarning, showSuccess } = useMetruToast()
const router = useRouter()

const testMediaAccess = async () => {
  const isUserMediaAvailable = await checkMediaAccess()
  if (isUserMediaAvailable) {
    showSuccess({
      message: 'Camera & microphone access granted!',
    })

    const textKeyMap = {
      'Cover letter': 'coverLetterText',
      CV: 'cvText',
      Skills: 'skillText',
    }

    const payload = {
      candidateEmail: candidateInfo.value?.email,
      [textKeyMap[props.header]]: userInput.value,
    }

    await closeupStore.upload(payload)
    router.push(`/teleprompter?script=${props.header}`)
  } else {
    showWarning({
      title: 'Camera or microphone not detected!',
      message: 'Please start video recording from a device that has a camera and a microphone.',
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
}>()

const emitChange = () => emit('change', {[props.header]: userInput.value})
</script>
