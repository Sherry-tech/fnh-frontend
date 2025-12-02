<template>
  <div class="rounded-lg bg-white p-4 shadow-md">
    <Loading v-if="loading" />
    <div ref="componentRef" v-else-if="email">
      <!-- Header -->
      <div class="flex items-center justify-between border-b pb-3 print:mt-4">
        <div class="flex items-center gap-4">
          <BaseIcon class="prime cursor-pointer prime-arrow-left" @click="navigateTo('/recruiter/emails/list')" />
          <h1 class="text-xl">Subject: {{ email.subject }}</h1>
        </div>
        <div class="flex items-center gap-5 text-gray-600">
          <BaseIcon
            class="prime cursor-pointer prime-reply"
            @click="
              navigateTo({ path: '/recruiter/emails/compose-email', query: { email: senderEmail, reply: 'true' } })
            "
          />

          <EmailAttachments v-if="email.attachments && email.attachments.length > 0" :attachments="email.attachments" />

          <BaseIcon class="prime cursor-pointer prime-user-plus" @click="showJCInvite = true" />
          <BaseIcon class="prime cursor-pointer prime-print" @click="handlePrint" />
          <BaseIcon class="prime cursor-pointer prime-trash" @click="deleteEmail" />
        </div>
      </div>

      <!-- Sub-header -->
      <div class="my-4 flex items-center justify-between bg-secondary-500 p-3 text-white print:bg-slate-400">
        <span>From: {{ senderEmail }}</span>
        <span>{{ formattedDate }}</span>
      </div>

      <!-- Email Body -->

      <BaseTextArea v-model="emailBody" name="emailBody" :rows="10" readonly />
    </div>
    <div v-else class="py-8 text-center text-gray-500">Could not load email.</div>
    <JCInvite v-model:visible="showJCInvite" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useEmailStore } from '~/stores/emailStore'
import { useConfirm } from '~/composables/useConfirm'
import BaseIcon from '~/components/base/Icon.vue'
import Loading from '~/components/Loading.vue'
import { useVueToPrint } from 'vue-to-print'
import EmailAttachments from '~/components/EmailAttachments.vue'
import BaseTextArea from '~/components/base/Textarea.vue'
import JCInvite from '~/components/JCInvite.vue'

const showJCInvite = ref(false)
const componentRef = ref()
const { handlePrint } = useVueToPrint({
  content: componentRef,
})

const { t } = useI18n()
const route = useRoute()
const emailStore = useEmailStore()
const { confirm } = useConfirm()
const { showSuccess } = useMetruToast()

const loading = ref(true)
const senderEmail = ref('')

const email = computed(() => emailStore.email)

const emailBody = computed(() => {
  return !email.value?.body || email.value.body === '\r\n' ? t('No email body available.') : email.value.body
})

const formattedDate = computed(() => {
  if (email.value?.date) {
    const date = new Date(email.value.date)
    return date.toISOString().split('T')[0]
  }
  return ''
})

onMounted(async () => {
  const messageId = route.query.id as string
  const emailAddress = route.query.email as string
  senderEmail.value = emailAddress

  if (messageId && emailAddress) {
    await emailStore.getEmail({ email: emailAddress, message_id: messageId })
  }
  loading.value = false
})

const deleteEmail = async () => {
  const confirmation = await confirm({ message: 'Are you sure you want to delete this Email?' })
  if (confirmation.accepted) {
    const messageId = route.query.id as string
    const emailAddress = route.query.email as string
    await emailStore.deleteEmail({ name: emailAddress, message_id: messageId })
    showSuccess({ message: 'The email has been deleted successfully.' })
    navigateTo('/recruiter/emails/list')
  }
}
</script>
