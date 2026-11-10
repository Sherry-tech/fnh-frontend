<template>
  <BaseSection :title="$t('Compose email')">
    <div class="mt-4 rounded-lg bg-white">
      <form @submit.prevent="send">
        <div class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-5">
          <label for="to" class="text-right font-medium">{{ $t('To:') }}</label>
          <BaseInput id="to" v-model="email" :readonly="emailReadonly" :placeholder="$t('Enter email address')" />

          <label for="subject" class="text-right font-medium">{{ $t('Subject:') }}</label>
          <div class="relative">
            <BaseInput id="subject" v-model="subject" :placeholder="$t('Enter subject')" class="pr-10" />
            <BaseIcon
              class="prime absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-xl text-gray-500 prime-paperclip hover:text-gray-700"
              @click="$refs.fileDoc.click()"
            />
          </div>
        </div>

        <div v-if="files.length" class="mt-4 flex flex-wrap gap-2">
          <BaseChip v-for="file in files" removable :key="file.name" @remove="handleRemove(file)">
            {{ file.name }}
          </BaseChip>
        </div>

        <div class="mt-5">
          <BaseTextarea v-model="body" :placeholder="$t('Type your message here...')" rows="10" />
        </div>

        <div class="mt-6 flex items-center justify-end gap-3">
          <BaseButton type="button" class="btn btn-secondary" @click="handleCancel">
            {{ $t('global.general.cancel') }}
          </BaseButton>
          <BaseButton severity="secondary" type="submit" class="btn btn-primary" :disabled="loading">
            {{ $t('global.general.send') }}
            <Icon v-if="loading" name="line-md:loading-twotone-loop" class="ml-2" />
          </BaseButton>
        </div>
      </form>
    </div>
    <input ref="fileDoc" style="display: none" type="file" multiple @change="uploadDocChange" />
  </BaseSection>
</template>

<script setup>
const route = useRoute()
const router = useRouter()
const emailStore = useEmailStore()
const { showSuccess } = useMetruToast()
const { t } = useI18n()
const { subjectText, aiReply } = storeToRefs(emailStore)

const files = ref([])
const subject = ref(subjectText.value || '')
const email = ref(route.query.email || '')
const body = ref(aiReply.value || '')
const loading = ref(false)
const fileDoc = ref(null)

const emailReadonly = computed(() => !!route.query.reply)

const handleCancel = () => {
  subjectText.value = ''
  aiReply.value = ''
  navigateTo('/recruiter/emails/list')
}
const send = async () => {
  try {
    loading.value = true
    const formData = new FormData()
    formData.append('to', email.value)
    formData.append('subject', subject.value)
    formData.append('body', body.value)
    files.value.forEach(file => formData.append('attachments', file))

    await emailStore.sendEmail(formData)
    showSuccess({
      message: t('Email was sent successfully!'),
    })
    router.push({ name: 'recruiter-emails-list' })
  } catch (e) {
    console.error('Error sending email:', e)
  } finally {
    loading.value = false
  }
}

const uploadDocChange = e => {
  const newFiles = Array.from(e.target.files)
  if (newFiles.length) {
    files.value = [...files.value, ...newFiles]
  }
  // Reset file input
  if (e.target) {
    e.target.value = null
  }
}

const handleRemove = fileToRemove => {
  files.value = files.value.filter(file => file.name !== fileToRemove.name)
}
</script>
