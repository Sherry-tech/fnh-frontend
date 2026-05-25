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
            v-tooltip.top="'Reply'"
            class="prime cursor-pointer prime-reply"
            @click="
              navigateTo({ path: '/recruiter/emails/compose-email', query: { email: senderEmail, reply: 'true' } })
            "
          />

          <EmailAttachments v-if="email.attachments && email.attachments.length > 0" :attachments="email.attachments" />

          <BaseIcon v-tooltip.top="'Reply with AI'" class="prime cursor-pointer prime-bolt" @click="handleBoltInvite" />
          <BaseIcon
            v-tooltip.top="'Invite'"
            class="prime cursor-pointer prime-user-plus"
            @click="handleInviteClick"
          />
          <BaseIcon v-tooltip.top="'Print'" class="prime cursor-pointer prime-print" @click="handlePrint" />
          <BaseIcon v-tooltip.top="'Delete'" class="prime cursor-pointer prime-trash" @click="deleteEmail" />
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
    <JCInvite
      v-model:visible="showJCInvite"
      :selectable="isSelectJC"
      :job-codes-override="filteredJCs"
      :sender-email="senderEmail"
      @ok="setSelectedJC"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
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
import type { Product } from '~/ts/types/jobManagement.types'

const showJCInvite = ref(false)
const componentRef = ref()
const { handlePrint } = useVueToPrint({
  content: componentRef,
})

const { t } = useI18n()
const route = useRoute()
const emailStore = useEmailStore()
const { confirm } = useConfirm()
const { showSuccess, showWarning } = useMetruToast()
const selectedJobCode = ref<Product | null>(null)
const loading = ref(true)
const isSelectJC = ref(false)
const senderEmail = ref('')
// `null` means "let JCInvite fetch & filter active JCs internally" (used by the
// plain Invite button). An array (possibly empty) means "use exactly this list",
// produced by the Reply-with-AI flow which pre-filters in selectable mode.
const filteredJCs = ref<Product[] | null>(null)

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
  const sender = route.query.sender as string
  senderEmail.value = sender

  if (messageId && emailAddress) {
    await emailStore.getEmail({ email: emailAddress, message_id: messageId })
  }
  loading.value = false
})

watch(showJCInvite, newVal => {
  if (!newVal) {
    isSelectJC.value = false
    filteredJCs.value = null
  }
})

const handleInviteClick = () => {
  // Plain Invite flow: let JCInvite fetch active JCs and filter out the ones
  // this sender has already completed a VI for.
  filteredJCs.value = null
  isSelectJC.value = false
  showJCInvite.value = true
}

watch(selectedJobCode, async newVal => {
  if (newVal) {
    getReply(newVal)
  }
})

const getReply = async (data?: Product) => {
  try {
    const payload: Record<string, any> = {
      from_email: email.value?.sender,
      email_body: email.value?.body,
      subject: email.value?.subject,
    }
    if (data) {
      payload.jobcode_ID = data._id.$oid
    }
    loading.value = true
    await emailStore.getAIReply(payload)
    if (data) {
      const jobcodeId = data.JobCode?.[0]?._id?.$oid
      if (jobcodeId) {
        const apiUrl = useRuntimeConfig().public.apiUrl
        const viLink = `${apiUrl}/video-interview/${jobcodeId}`
        emailStore.aiReply = `${emailStore.aiReply || ''}\n\n${viLink}`
      }
    }
    loading.value = false
    navigateTo({ path: '/recruiter/emails/compose-email', query: { email: senderEmail.value, reply: 'true' } })
  } catch (e) {
    console.error(e)
  }
}

const handleBoltInvite = async () => {
  // Only show JC selection for JCs the sender hasn't done a VI for.
  // If they've completed VIs for every active JC, skip the modal.
  loading.value = true
  try {
    filteredJCs.value = await emailStore.getJCsNotInterviewed(senderEmail.value)
  } finally {
    loading.value = false
  }
  if (filteredJCs.value && filteredJCs.value.length) {
    isSelectJC.value = true
    showJCInvite.value = true
  } else {
    getReply()
  }
}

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

const setSelectedJC = (data: Product | null) => {
  selectedJobCode.value = data
}
</script>
