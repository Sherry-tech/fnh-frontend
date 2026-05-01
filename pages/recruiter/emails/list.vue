<template>
  <div>
    <BaseSection :title="!$route.query.email ? $t('Incoming Overview') : $t('Inbox')">
      <template #icons>
        <div class="flex items-center space-x-2">
          <BaseButton v-if="$route.query.senderEmail" @click="$router.push({ query: {} })">
            {{ $t('Back') }}
          </BaseButton>
          <BaseButton severity="secondary" @click="$router.push('/recruiter/emails/compose-email')">
            {{ $t('Compose email') }}
          </BaseButton>
          <BaseButton @click="fetchEmails"> {{ $t('Reload') }} </BaseButton>
          <BaseIcon
            class="iconify cursor-pointer text-2xl text-surface-400 prime-info-circle"
            @click="isInfoModalVisible = true"
          />
        </div>
      </template>
      <div v-if="loading" class="flex h-64 items-center justify-center">
        <Loading />
      </div>

      <div v-else class="mt-4">
        <BaseTable
          paginator
          rows="10"
          :columns="tableColumns"
          :table-data="tableData"
          :emptyMessage="$t('You have not created any e-mails yet!')"
        >
          <template #date="{ data }">
            {{ dayjs(data.date).format('YYYY-MM-DD') }}
          </template>
          <template #Status="{ data }">
            <div class="flex items-center">
              <span
                class="mr-2 h-3 w-3 rounded-full"
                :class="{
                  'bg-blue-500': data.status === 'User',
                  'bg-green-500': data.status?.includes('JC'),
                  'bg-orange-500': data.status?.includes('JA'),
                }"
              ></span>
              <span class="font-bold">{{ data.status }}</span>
            </div>
          </template>
          <template #Invite="{ data }">
            <BaseButton severity="secondary" size="small" label="Invite" @click="handleInvite(data)" />
            <JCInvite :visible="openedInviteId === data.message_id" @update:visible="openedInviteId = null" />
          </template>
          <template #Progress="{ data }">
            {{ getProgress(data) }}
          </template>
          <template #Options="{ data }">
            <div class="flex items-center justify-end space-x-2">
              <BaseIcon v-if="data.status?.includes('CP')" title="Open CP" class="prime cursor-pointer prime-user" />
              <BaseIcon
                v-if="!$route.query.senderEmail"
                class="prime cursor-pointer prime-arrow-right"
                title="Open inbox"
                @click="$router.push({ query: { senderEmail: data.name } })"
              />
              <BaseIcon
                class="prime cursor-pointer prime-envelope"
                title="Open email"
                @click="
                  $router.push({
                    path: '/recruiter/emails/preview-email',
                    query: { email: imapConfig?.imap_email, id: data.message_id, sender: data.name },
                  })
                "
              />
              <BaseIcon class="prime cursor-pointer prime-trash" title="Delete" @click="handleDelete(data)" />
            </div>
          </template>
        </BaseTable>
      </div>
    </BaseSection>

    <BaseDialog v-model:visible="isConfigError" @hide="isConfigError = false" class="w-1/2">
      <h1 class="mb-4 text-center text-xl font-semibold">{{ $t('Enable Email') }}</h1>
      <div class="text-center">
        <p class="my-4">
          {{
            $t(
              'Please configure IMAP/SMTP settings under Settings > Company to enable email functionality within Find & Hire.',
            )
          }}
        </p>
      </div>

      <div class="text-center">
        <BaseButton @click="navigateToSettings">{{ $t('OK') }}</BaseButton>
      </div>
    </BaseDialog>

    <BaseDialog v-model:visible="isInfoModalVisible" @hide="isInfoModalVisible = false">
      <div>
        <h1 class="mb-4 text-center text-xl font-bold">{{ $t('Status and Progress') }}</h1>
        <p class="font-bold">{{ $t('This label indicates the current status within the Find & Hire platform.') }}</p>
        <ul class="list-inside list-disc">
          <li>
            <span class="font-semibold">{{ $t('User:') }}</span>
            {{ $t('The person has not yet registered with Find & Hire.') }}
          </li>
          <li>
            <span class="font-semibold">{{ $t('CP:') }}</span>
            {{ $t('The candidate has registered with Find & Hire.') }}
          </li>
          <li>
            <span class="font-semibold">{{ $t('CP JA:') }}</span>
            {{ $t('The candidate is registered with Find & Hire and has applied to a JobAd.') }}
          </li>
          <li>
            <span class="font-semibold">{{ $t('CP JC:') }}</span>
            {{ $t('The candidate is registered with Find & Hire and has applied and submitted a video interview.') }}
          </li>
        </ul>
        <p class="mt-4 font-bold">
          {{ $t('This field indicates the current status of the interview invitation sent to the user') }}
        </p>
        <ul class="list-inside list-disc">
          <li>
            <span class="font-semibold">{{ $t('Email1:') }}</span>
            {{ $t('Shows when the first invitation was sent to candidate') }}
          </li>
          <li>
            <span class="font-semibold">{{ $t('Granted:') }}</span>
            {{
              $t(
                'Indicates the user requested a retry of their interview recording and the recruiter accepted (for jobs allowing manual additional requests)',
              )
            }}
          </li>
          <li>
            <span class="font-semibold">{{ $t('Declined:') }}</span>
            {{ $t('The recruiter rejected the retry request by candidate.') }}
          </li>
          <li>
            <span class="font-semibold">{{ $t('Canceled by recruiter:') }}</span>
            {{ $t('The recruiter withdrew the invitation.') }}
          </li>
        </ul>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useEmailStore } from '~/stores/emailStore'
import { useRecruiterStore } from '~/stores/recruiterStore'
import { storeToRefs } from 'pinia'
import { useRouter, useRoute } from 'vue-router'
import dayjs from 'dayjs'
import type { EmailItem } from '~/ts/types/email.types'

const emailStore = useEmailStore()
const recruiterStore = useRecruiterStore()
const router = useRouter()
const route = useRoute()
const { showSuccess } = useMetruToast()

const { emails } = storeToRefs(emailStore)
const { imapConfig } = storeToRefs(recruiterStore)
console.log('emails: ', emails.value)

const loading = ref(false)
const isConfigError = ref(false)
const isInfoModalVisible = ref(false)
const openedInviteId = ref<string | null>(null)
const { confirm } = useConfirm()

const selectedSender = ref<string | undefined>(undefined)

const tableColumns = computed(() => {
  const baseColumns = [
    { field: 'name', header: 'Name' },
    { field: 'date', header: 'Date', template: true },
    { field: 'subject', header: 'Subject' },
  ]
  if (!selectedSender.value) {
    return [
      ...baseColumns,
      { field: 'Status', header: 'Status', template: true },
      { field: 'Invite', header: 'Invite', template: true },
      { field: 'Progress', header: 'Progress', template: true },
      { field: 'Options', header: 'Options', template: true },
    ]
  }
  return [...baseColumns, { field: 'Options', header: 'Options', template: true }]
})

const uniqueEmails = computed((): EmailItem[] => {
  const unique = emails.value.reduce((acc: Record<string, EmailItem>, curr: EmailItem) => {
    if (!acc[curr.sender]) {
      acc[curr.sender] = curr
    }
    return acc
  }, {})
  return Object.values(unique)
})

const senderEmails = computed((): EmailItem[] => {
  if (selectedSender.value) {
    return emails.value.filter((email: EmailItem) => email.name === selectedSender.value)
  }
  return []
})

const tableData = computed(() => {
  return selectedSender.value ? senderEmails.value : uniqueEmails.value
})

watch(
  () => route.query.senderEmail,
  newEmail => {
    selectedSender.value = newEmail as string | undefined
  },
  { immediate: true },
)

watch(isInfoModalVisible, newVal => {
  console.log('newVal: ', newVal)
})

const fetchEmails = async () => {
  loading.value = true
  try {
    await emailStore.getEmailList()
  } catch (error) {
    console.error('Failed to fetch emails:', error)
  } finally {
    loading.value = false
  }
}

const handleInvite = (data: any) => {
  router.push({ query: { email: data.sender } })
  openedInviteId.value = data.message_id
}

const checkConfig = async () => {
  loading.value = true
  try {
    await recruiterStore.getImap()
    await recruiterStore.getSmtp()
    if (!recruiterStore.imapConfig || !recruiterStore.smtpConfig) {
      isConfigError.value = true
    } else if (emails.value.length === 0) {
      await fetchEmails()
    }
  } catch (error) {
    isConfigError.value = true
    console.error('Failed to get email configs:', error)
  } finally {
    loading.value = false
  }
}

const navigateToSettings = () => {
  isConfigError.value = false
  router.push('/recruiter/settings/company')
}

const inviteCandidate = (email: string) => {
  // Logic to invite candidate
  console.log('Inviting:', email)
}

const getProgress = (data: any) => {
  if (data.interview_booking && Object.keys(data.interview_booking).length) {
    const info = data.interview_booking.candidateList[0]
    if (!info) return ''
    if (info.sentReminder) return 'Reminder Sent'
    if (info.interviewDone) return 'Interview Done'
    if (info.recruiterCancelled) return 'Canceled by Recruiter'
    if (info.candidateCancelled) return 'Canceled by Candidate'
    if (info.emailSent && info.emailSent.length) return 'email ' + info.emailSent[info.emailSent.length - 1].emailNumber
  }
  return ''
}

const handleDelete = async (rowData: any) => {
  const confirmation = await confirm({ message: 'Are you sure you want to delete this Email?' })
  if (confirmation.accepted) {
    try {
      await emailStore.deleteEmail(rowData)
      const filtered = emails.value.filter(email => email.message_id !== rowData.message_id)
      emailStore.updateEmailList(filtered)
      showSuccess({ message: 'The email has been deleted successfully.' })
    } catch (error) {
      console.error('Failed to delete email:', error)
      // You might want to add an error toast here
    }
  }
}

onMounted(() => {
  if (emails.value.length === 0) checkConfig()
})
</script>
