<template>
  <div>
    <BaseSection :title="$t('global.inbox.title')" border>
      <div class="grid grid-cols-12 gap-6">
        <!-- LEFT: Chat list -->
        <div class="col-span-12 lg:col-span-4">
          <div class="rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <div class="flex items-center gap-3 p-4">
              <BaseButton
                class="flex-1"
                severity="secondary"
                :disabled="authStore.isCandidate"
                @click="openNewMessageDialog"
              >
                {{ $t('global.inbox.newMessage') }}
              </BaseButton>
            </div>

            <div class="px-4 pb-4">
              <BaseInput
                v-model="search"
                name="browseMessages"
                type="text"
                :placeholder="$t('global.inbox.browseMessages')"
                class="w-full"
                @input="filterList"
              />
            </div>

            <div class="max-h-[560px] overflow-auto border-t border-surface-200">
              <div v-if="isLoadingList" class="p-4 text-sm text-surface-500">{{ $t('global.inbox.loading') }}</div>

              <div v-else-if="filteredMessages.length" class="divide-y divide-surface-200">
                <div
                  v-for="m in filteredMessages"
                  :key="m.id"
                  type="button"
                  class="flex w-full cursor-pointer items-start gap-4 p-4 text-left"
                  :class="selectedMessage === m.id ? 'border-l-4 !border-l-secondary-500' : ''"
                  @click="messageSelectedByEmail(m.userEmail)"
                >
                  <img class="h-14 w-14 rounded-md object-cover" :src="avatarUrl(m.profilePic)" alt="avatar" />

                  <div class="min-w-0 flex-1">
                    <div class="flex items-start justify-between gap-3">
                      <p class="truncate text-lg font-semibold text-surface-900">
                        {{ m.name }}
                      </p>
                      <p class="shrink-0 text-xs font-medium text-secondary-500">
                        {{ formatListDate(m.date) }}
                      </p>
                    </div>

                    <p class="truncate text-sm text-surface-500">
                      {{ m.company || '' }}
                    </p>

                    <div class="mt-1 flex items-center justify-between gap-3">
                      <p class="truncate text-sm" :class="m.unreadCount > 0 ? 'text-surface-900' : 'text-surface-500'">
                        {{ m.subject || '' }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else class="flex flex-col items-center justify-center gap-3 p-10 text-center">
                <img class="h-24 w-24 opacity-60" src="/images/default-pic.png" alt="No messages" />
                <p class="text-sm text-surface-600">{{ $t('global.inbox.noMessages') }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT: Chat thread -->
        <div class="col-span-12 lg:col-span-8">
          <div class="rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <!-- header -->
            <div class="flex items-center justify-between gap-4 p-6">
              <div class="flex items-center gap-4">
                <img
                  class="h-20 w-20 rounded-md object-cover"
                  :src="avatarUrl(selectedMessageInfo?.profilePic)"
                  alt="avatar"
                />
                <div>
                  <p class="text-lg font-semibold text-secondary-500">
                    {{ selectedMessageInfo?.subject || '' }}
                  </p>
                  <p class="text-2xl font-semibold text-surface-900">
                    {{ selectedMessageInfo?.name || $t('global.inbox.selectChat') }}
                  </p>
                </div>
              </div>

              <div class="flex items-center">
                <BaseIcon
                  v-if="selectedMessage"
                  class="prime cursor-pointer prime-ellipsis-h"
                  @click="toggleMessageMenu"
                />

                <div v-if="openMessageMenu" class="relative">
                  <div
                    class="absolute right-0 top-2 z-10 w-40 overflow-hidden rounded-lg border border-surface-200 bg-white shadow-lg"
                  >
                    <button
                      type="button"
                      class="w-full px-4 py-2 text-left text-sm text-surface-700 hover:bg-surface-50"
                      @click="delChatHistory"
                    >
                      {{ $t('global.general.delete') }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div class="h-[3px] w-full bg-primary-500" />

            <!-- messages -->
            <div ref="messagesWrap" class="h-[520px] overflow-auto p-6">
              <div v-if="!selectedMessageInfo" class="grid h-full place-items-center text-surface-500">
                {{ $t('global.inbox.selectConversation') }}
              </div>

              <div v-else-if="isLoadingHistory" class="grid h-full place-items-center text-surface-500">
                {{ $t('global.inbox.loading') }}
              </div>

              <div v-else class="space-y-6">
                <template v-for="item in timeline" :key="item.key">
                  <div v-if="item.type === 'day'" class="flex items-center gap-4 py-2">
                    <div class="h-px flex-1 bg-surface-200" />
                    <div class="text-xs font-semibold text-surface-500">{{ item.label }}</div>
                    <div class="h-px flex-1 bg-surface-200" />
                  </div>

                  <div v-else class="flex" :class="item.isMine ? 'justify-end' : 'justify-start'">
                    <div class="flex max-w-[70%] items-end gap-3" :class="item.isMine ? 'flex-row-reverse' : ''">
                      <img
                        v-if="!item.isMine"
                        class="h-10 w-10 rounded-md object-cover"
                        :src="avatarUrl(selectedMessageInfo?.profilePic)"
                        alt="avatar"
                      />

                      <div>
                        <div
                          class="rounded-lg px-4 py-3 text-sm"
                          :class="
                            item.isMine
                              ? 'bg-surface-100 text-surface-800'
                              : 'bg-white text-secondary-500 ring-1 ring-surface-200'
                          "
                        >
                          <InboxAttachment
                            v-if="item.message.attachment"
                            :link="item.message.attachLink"
                            :file-name="item.message.msgBody"
                          />
                          <template v-else>
                            {{ item.message.msgBody }}
                          </template>
                        </div>
                        <div class="mt-1 text-xs text-surface-400" :class="item.isMine ? 'text-right' : 'text-left'">
                          {{ formatTime(item.message.createdDate) }}
                        </div>
                      </div>
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <!-- composer -->
            <div class="border-t border-surface-200 p-6">
              <div class="flex flex-col gap-3">
                <!-- message box: staged attachments on top, text below; both go out when Send is pressed -->
                <div
                  class="flex cursor-text flex-col rounded-lg border border-surface-200 bg-white transition-colors focus-within:border-primary-500"
                  :class="{ 'cursor-default bg-surface-50': !selectedMessageInfo || isSending }"
                  @click.self="messageInput?.focus()"
                >
                  <div
                    v-if="pendingAttachments.length"
                    class="flex max-h-44 flex-wrap gap-2 overflow-y-auto border-b border-surface-100 p-3"
                  >
                    <div
                      v-for="a in pendingAttachments"
                      :key="a.id"
                      class="flex w-56 max-w-full items-center gap-2 rounded-lg bg-surface-50 py-1.5 pl-1.5 pr-1 ring-1 ring-surface-200"
                    >
                      <img
                        v-if="a.thumbnail"
                        :src="a.thumbnail"
                        :alt="a.file.name"
                        class="h-10 w-10 shrink-0 rounded bg-white object-cover object-top ring-1 ring-surface-200"
                      />
                      <div
                        v-else
                        class="grid h-10 w-10 shrink-0 place-items-center rounded bg-white ring-1 ring-surface-200"
                      >
                        <BaseIcon class="text-2xl" :class="attachmentKindInfo[a.kind].icon" />
                      </div>
                      <div class="min-w-0 flex-1">
                        <p class="truncate text-xs font-medium text-surface-800" :title="a.file.name">
                          {{ a.file.name }}
                        </p>
                        <p class="text-xs text-surface-500">{{ formatFileSize(a.file.size) }}</p>
                      </div>
                      <button
                        type="button"
                        class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-surface-500 hover:bg-surface-200 hover:text-surface-800 disabled:pointer-events-none disabled:opacity-50"
                        :disabled="isSending"
                        :aria-label="$t('global.inbox.removeAttachment', { name: a.file.name })"
                        @click="removePendingAttachment(a.id)"
                      >
                        <BaseIcon class="text-base ph-x" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    ref="messageInput"
                    v-model="newChatMessage"
                    class="w-full resize-none rounded-lg bg-transparent p-4 text-sm outline-none"
                    :class="pendingAttachments.length ? 'min-h-[72px]' : 'min-h-[110px]'"
                    :placeholder="
                      pendingAttachments.length
                        ? $t('global.inbox.addMessageOptional')
                        : $t('global.inbox.writeMessage')
                    "
                    :disabled="!selectedMessageInfo || isSending"
                    @keydown.enter.exact.prevent="sendChatMessage"
                  />
                </div>

                <div class="flex items-center justify-between gap-3">
                  <p class="text-xs text-surface-400">{{ $t('global.inbox.attachmentHint') }}</p>
                  <div class="flex items-center gap-3">
                    <input ref="attachmentInput" type="file" multiple class="hidden" @change="onAttachmentSelected" />
                    <BaseButton
                      icon="pi pi-paperclip"
                      variant="text"
                      rounded
                      severity="secondary"
                      :disabled="!selectedMessageInfo || isSending"
                      :aria-label="$t('global.inbox.attachFiles')"
                      @click="selectAttachment"
                    />
                    <BaseButton severity="secondary" :loading="isSending" :disabled="!canSend" @click="sendChatMessage">
                      {{ $t('global.general.send') }}
                    </BaseButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseSection>

    <!-- New Message Dialog -->
    <BaseDialog
      v-model:visible="showNewMessagePopup"
      dismissableMask
      :breakpoints="{ '767px': '95%' }"
      :style="{ width: '60%' }"
      pt:header="hidden"
    >
      <template #container>
        <div class="rounded-xl bg-white">
          <div class="flex items-start justify-between gap-4 border-b border-surface-200 p-6">
            <h2 class="text-2xl font-semibold text-surface-900">{{ $t('global.inbox.message') }}</h2>
            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-lg text-secondary-500 hover:bg-secondary-50"
              @click="closeNewMessagePopup"
              :aria-label="$t('global.general.close')"
            >
              <span class="prime text-2xl prime-times" />
            </button>
          </div>

          <form class="p-6" @submit.prevent="sendNewMessage">
            <div class="grid gap-5">
              <BaseSelect
                v-model="newMessageReceiver"
                name="recipient"
                :options="recipientOptions"
                option-value="value"
                :placeholder="$t('global.inbox.selectRecipient')"
                class="w-full"
                :disabled="isLoadingRecipients"
                filter
              />

              <div
                class="flex flex-col rounded-lg border border-surface-200 bg-white transition-colors focus-within:border-primary-500"
              >
                <div
                  v-if="newMessagePendingAttachments.length"
                  class="flex max-h-44 flex-wrap gap-2 overflow-y-auto border-b border-surface-100 p-3"
                >
                  <div
                    v-for="a in newMessagePendingAttachments"
                    :key="a.id"
                    class="flex w-56 max-w-full items-center gap-2 rounded-lg bg-surface-50 py-1.5 pl-1.5 pr-1 ring-1 ring-surface-200"
                  >
                    <img
                      v-if="a.thumbnail"
                      :src="a.thumbnail"
                      :alt="a.file.name"
                      class="h-10 w-10 shrink-0 rounded bg-white object-cover object-top ring-1 ring-surface-200"
                    />
                    <div
                      v-else
                      class="grid h-10 w-10 shrink-0 place-items-center rounded bg-white ring-1 ring-surface-200"
                    >
                      <BaseIcon class="text-2xl" :class="attachmentKindInfo[a.kind].icon" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-xs font-medium text-surface-800" :title="a.file.name">
                        {{ a.file.name }}
                      </p>
                      <p class="text-xs text-surface-500">{{ formatFileSize(a.file.size) }}</p>
                    </div>
                    <button
                      type="button"
                      class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-surface-500 hover:bg-surface-200 hover:text-surface-800 disabled:pointer-events-none disabled:opacity-50"
                      :disabled="isSendingNewMessage"
                      :aria-label="$t('global.inbox.removeAttachment', { name: a.file.name })"
                      @click="removeNewMessagePendingAttachment(a.id)"
                    >
                      <BaseIcon class="text-base ph-x" />
                    </button>
                  </div>
                </div>

                <textarea
                  v-model="newMessageText"
                  class="min-h-[300px] w-full resize-none rounded-lg bg-transparent p-4 text-sm outline-none"
                  :placeholder="$t('global.inbox.messageTextPlaceholder')"
                  :disabled="isSendingNewMessage"
                />
              </div>

              <div class="flex items-center justify-between gap-3">
                <p class="text-xs text-surface-400">{{ $t('global.inbox.attachmentHint') }}</p>
                <input
                  ref="newMessageAttachmentInput"
                  type="file"
                  multiple
                  class="hidden"
                  @change="onNewMessageAttachmentSelected"
                />
                <BaseButton
                  type="button"
                  icon="pi pi-paperclip"
                  variant="text"
                  rounded
                  severity="secondary"
                  :disabled="isSendingNewMessage"
                  :aria-label="$t('global.inbox.attachFiles')"
                  @click="newMessageAttachmentInput?.click()"
                />
              </div>
            </div>

            <div class="mt-6 flex items-center justify-end gap-4">
              <BaseButton type="button" class="min-w-44" :disabled="isSendingNewMessage" @click="closeNewMessagePopup">
                {{ $t('global.general.cancel') }}
              </BaseButton>
              <BaseButton
                type="submit"
                severity="secondary"
                class="min-w-44"
                :loading="isSendingNewMessage"
                :disabled="!canSendNewMessage"
              >
                {{ $t('global.general.send') }}
              </BaseButton>
            </div>
          </form>
        </div>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

import type { SelectValue } from '~/ts/types/general.types'
import type {
  CandidateListItem,
  ChatAttachmentResponse,
  ChatMessage,
  ChatListResponse,
  RecruiterListItem,
} from '~/ts/types/inbox.types'
import type { AttachmentKind } from '~/utils/attachmentFile'

type ChatListItem = {
  id: string
  unreadCount: number
  subject: string
  userEmail: string
  roomMembers: string[]
  name: string
  company: string | null
  profilePic: string
  date: number
}

type UiChatMessage = {
  id: string
  fromEmail: string
  msgBody: string
  createdDate: number
  attachment: boolean
  attachLink: string
}

type TimelineItem =
  | { type: 'day'; key: string; label: string }
  | { type: 'msg'; key: string; isMine: boolean; message: UiChatMessage }

const inboxStore = useInboxStore()
const authStore = useAuthStore()
// NOTE:
// We intentionally do not rely on `inboxStore.isLoading` for the sidebar, because
// the store loading flag is shared by both chat list + chat history.
// Using local flags prevents showing a loading state in the conversations list
// while we fetch chatHistory.
const chat = useChat()
const route = useRoute()
const router = useRouter()
const { $dayjs } = useNuxtApp()
const { confirm } = useConfirm()
const { t, locale } = useI18n()

// dayjs has no locale loaded in this app, so its `dddd` is always English; Intl names the
// weekday in the UI language.
const weekdayName = (date: number | Date) => new Intl.DateTimeFormat(locale.value, { weekday: 'long' }).format(date)

const defaultProfilePic = '/user/default-pic.png'

// UI state
const openMessageMenu = ref(false)
const selectedMessage = ref<string | null>(null)
const selectedMessageInfo = ref<ChatListItem | null>(null)
const roomMembers = ref<string[]>([])
const toEmail = ref<string>('')
const { showSuccess, showWarning } = useMetruToast()

const search = ref('')
const allMessages = ref<ChatListItem[]>([])
const filteredMessages = ref<ChatListItem[]>([])

const chats = ref<UiChatMessage[]>([])
const newChatMessage = ref('')

const isLoadingList = ref(false)
const isLoadingHistory = ref(false)

// new message dialog
const showNewMessagePopup = ref(false)
const newMessageReceiver = ref('')
const newMessageText = ref('')

const isLoadingRecipients = ref(false)
const recipientOptions = ref<SelectValue[]>([])

const messagesWrap = ref<HTMLElement | null>(null)

// attachments
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024
const MAX_ATTACHMENTS = 5
// The hint shown under both composers is `global.inbox.attachmentHint` — keep it in step with these limits.
const attachmentInput = ref<HTMLInputElement | null>(null)
const messageInput = ref<HTMLTextAreaElement | null>(null)
const isSending = ref(false)

type PendingAttachment = {
  id: number
  file: File
  kind: AttachmentKind
  // object URL of the file, only for kinds we can preview (image / pdf)
  objectUrl: string | null
  thumbnail: string | null
}
let nextAttachmentId = 0

// The composer and the "New Message" dialog each stage their own attachments, so a file
// picked in one never leaks into the other — this factory backs both queues.
const createAttachmentStaging = () => {
  const pendingAttachments = ref<PendingAttachment[]>([])

  const releasePendingAttachment = (a: PendingAttachment) => {
    if (!a.objectUrl) return
    forgetPdfThumbnail(a.objectUrl)
    URL.revokeObjectURL(a.objectUrl)
  }

  const addPendingAttachment = (file: File) => {
    const kind = getAttachmentKind(getFileExtension(file.name))
    const objectUrl = kind === 'image' || kind === 'pdf' ? URL.createObjectURL(file) : null
    const id = ++nextAttachmentId
    pendingAttachments.value.push({ id, file, kind, objectUrl, thumbnail: kind === 'image' ? objectUrl : null })

    if (kind === 'pdf' && objectUrl) {
      getPdfThumbnail(objectUrl)
        .then(src => {
          const a = pendingAttachments.value.find(p => p.id === id)
          if (a) a.thumbnail = src
        })
        .catch(() => {
          // not a readable PDF: the chip keeps the file icon
        })
    }
  }

  const removePendingAttachment = (id: number) => {
    const a = pendingAttachments.value.find(p => p.id === id)
    if (!a) return
    releasePendingAttachment(a)
    pendingAttachments.value = pendingAttachments.value.filter(p => p.id !== id)
  }

  const clearPendingAttachments = () => {
    pendingAttachments.value.forEach(releasePendingAttachment)
    pendingAttachments.value = []
  }

  // Validates + stages picked files, warning about anything rejected (empty, oversized, over the count limit)
  const stageFiles = (files: File[]) => {
    const rejected: string[] = []
    for (const file of files) {
      // An empty file is stored with attachLink '' — the backend then fails to delete that chat group
      if (file.size === 0) {
        rejected.push(t('global.inbox.fileEmpty', { name: file.name }))
        continue
      }
      if (file.size >= MAX_ATTACHMENT_SIZE) {
        rejected.push(t('global.inbox.fileTooLarge', { name: file.name }))
        continue
      }
      const isDuplicate = pendingAttachments.value.some(
        a => a.file.name === file.name && a.file.size === file.size && a.file.lastModified === file.lastModified,
      )
      if (isDuplicate) continue
      if (pendingAttachments.value.length >= MAX_ATTACHMENTS) {
        rejected.push(t('global.inbox.tooManyFiles', { max: MAX_ATTACHMENTS }))
        break
      }
      addPendingAttachment(file)
    }
    if (rejected.length) showWarning({ message: t('global.inbox.notAttached', { reasons: rejected.join('; ') }) })
  }

  return { pendingAttachments, removePendingAttachment, clearPendingAttachments, stageFiles }
}

const {
  pendingAttachments,
  removePendingAttachment,
  clearPendingAttachments,
  stageFiles: stageComposerFiles,
} = createAttachmentStaging()

// new message dialog attachments
const isSendingNewMessage = ref(false)
const newMessageAttachmentInput = ref<HTMLInputElement | null>(null)
const {
  pendingAttachments: newMessagePendingAttachments,
  removePendingAttachment: removeNewMessagePendingAttachment,
  clearPendingAttachments: clearNewMessagePendingAttachments,
  stageFiles: stageNewMessageFiles,
} = createAttachmentStaging()

const onNewMessageAttachmentSelected = (e: Event) => {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''
  stageNewMessageFiles(files)
}

onBeforeUnmount(() => {
  clearPendingAttachments()
  clearNewMessagePendingAttachments()
})

const avatarUrl = (src?: string | null) => {
  if (!src) return defaultProfilePic
  return src
}

const formatTime = (ts: number) => {
  // time shown near message
  return $dayjs(ts).format('hh:mm A')
}

const formatListDate = (ts: number) => {
  // left list date: Today/Yesterday/weekday/yyy-mm-dd
  const messageDate = $dayjs(ts).endOf('day')
  const currentDate = $dayjs().endOf('day')
  const diff = currentDate.diff(messageDate, 'days')
  if (diff < 1) return $dayjs(ts).format('HH:mm')
  if (diff === 1) return t('global.inbox.yesterday')
  if (diff > 1 && diff <= 7) return weekdayName(ts)
  return $dayjs(ts).format('YYYY-MM-DD')
}

const scrollToBottom = async () => {
  await nextTick()
  if (!messagesWrap.value) return
  messagesWrap.value.scrollTop = messagesWrap.value.scrollHeight
}

const filterList = () => {
  const q = search.value.trim().toLowerCase()
  if (!q) {
    filteredMessages.value = allMessages.value.slice()
    return
  }
  const keys: (keyof ChatListItem)[] = ['name', 'company', 'subject', 'userEmail']
  filteredMessages.value = allMessages.value.filter(m => {
    return keys.some(k => {
      const val = m[k]
      return val ? String(val).toLowerCase().includes(q) : false
    })
  })
}

const normalizeChatList = (response: ChatListResponse[]) => {
  const fromEmail = authStore.userEmail || chat.fromEmail
  const userList: ChatListItem[] = []
  const seenCountFor = (containerIndex: number, email: string) => {
    // API shape is inconsistent in types; keep it defensive
    const container: any = response[containerIndex]
    if (!container?.unseen?.length) return 0
    let count = 0
    container.unseen.forEach((un: any) => {
      un?._id?.seenBy?.forEach((seenByUser: any) => {
        if (seenByUser?.userEmail === email) count = un.count
      })
    })
    return count
  }

  response.forEach((container: any, containerIndex: number) => {
    container?.room?.forEach((room: any) => {
      room?._id?.toEmail?.forEach((user: any) => {
        if (!user?.userEmail) return
        if (user.userEmail === fromEmail) return
        if (userList.some(u => u.userEmail === user.userEmail)) return

        userList.push({
          id: user.userEmail,
          unreadCount: seenCountFor(containerIndex, user.userEmail),
          subject: room.firstSub || '',
          userEmail: user.userEmail,
          roomMembers: room.roomMembers || [fromEmail, user.userEmail],
          name: `${user.userFirstName || ''} ${user.userLastName || ''}`.trim() || user.userEmail,
          company: user.companyName || null,
          profilePic: user.userProfilePic || defaultProfilePic,
          date: room.lastDateTime?.$date ? new Date(room.lastDateTime.$date).getTime() : Date.now(),
        })
      })
    })
  })

  userList.sort((a, b) => b.date - a.date)
  allMessages.value = userList
  filterList()
}

const getMessages = async (loading: boolean = true) => {
  loading ? (isLoadingList.value = true) : null
  try {
    const data = await inboxStore.getChatList()
    normalizeChatList(data)
  } finally {
    isLoadingList.value = false
  }
}

let historyRequestId = 0

// `showLoader` only when opening a conversation: live refreshes must keep the messages mounted,
// otherwise every attachment preview is torn down and rebuilt on each incoming message
const getChatHistory = async (showLoader: boolean = true) => {
  if (!roomMembers.value.length) return
  const requestId = ++historyRequestId
  const members = roomMembers.value.slice()
  if (showLoader) isLoadingHistory.value = true
  try {
    const history = await inboxStore.getChatHistory(members)
    // a newer request (e.g. the user switched conversations) owns the thread now
    if (requestId !== historyRequestId) return
    // map to UI model and sort ascending
    const mapped: UiChatMessage[] = (history || []).map((c: ChatMessage) => ({
      id: c._id.$oid,
      fromEmail: c.fromEmail,
      msgBody: c.message,
      createdDate: c.serverDateTime?.$date ? new Date(c.serverDateTime.$date).getTime() : Date.now(),
      attachment: Boolean(c.attachment),
      attachLink: c.attachLink || '',
    }))
    mapped.sort((a, b) => a.createdDate - b.createdDate)
    chats.value = mapped

    chat.join(toEmail.value || null, members)
    await inboxStore.updateSeen(members)
    await scrollToBottom()
  } finally {
    if (requestId === historyRequestId) isLoadingHistory.value = false
  }
}

const messageSelectedByEmail = async (email: string) => {
  const info = allMessages.value.find(m => m.userEmail === email) || null
  selectedMessageInfo.value = info
  selectedMessage.value = info?.id || null

  if (!info) return
  // staged files belong to the conversation they were picked in — never carry them to another person
  if (toEmail.value !== info.userEmail) clearPendingAttachments()
  toEmail.value = info.userEmail
  roomMembers.value = info.roomMembers

  openMessageMenu.value = false

  // update route query (so refresh keeps selection)
  router.replace({ query: { ...route.query, email: encodeURIComponent(email) } })

  await getChatHistory()
}

const toggleMessageMenu = () => {
  openMessageMenu.value = !openMessageMenu.value
}

const canSend = computed(
  () =>
    Boolean(selectedMessageInfo.value) &&
    !isSending.value &&
    (Boolean(newChatMessage.value.trim()) || pendingAttachments.value.length > 0),
)

// Attachments are uploaded first (in the order they were picked), then the text goes out as its own
// message, so the thread reads "file(s) → text". On any failure nothing more is sent and whatever
// wasn't sent stays in the composer to retry.
const sendChatMessage = async () => {
  if (!canSend.value) return
  const text = newChatMessage.value.trim()
  // Captured once: the user may switch conversations while uploads are running
  const members = roomMembers.value.slice()
  const attachments = pendingAttachments.value.slice()

  // Text only travels over the websocket, so don't start (and half-send) without it
  if (text && !chat.isOpen()) {
    showWarning({ message: t('global.inbox.connectionLost') })
    return
  }

  isSending.value = true
  try {
    for (const a of attachments) {
      let res: ChatAttachmentResponse
      try {
        res = await inboxStore.uploadAttachment({ file: a.file, roomMembers: members })
      } catch {
        // store already showed the warning
        return
      }
      removePendingAttachment(a.id)
      // The upload already saved the message; attachBool only delivers it live (the backend won't save it again)
      chat.send({
        message: res.attachmentLink,
        isMsg: true,
        attachBool: true,
        datetime: new Date(),
        recipients: members,
      })
    }

    if (text) {
      if (!chat.isOpen()) {
        showWarning({ message: t('global.inbox.connectionLostNotSent') })
        return
      }
      chat.send({ message: text, isMsg: true, datetime: new Date(), recipients: members })
      newChatMessage.value = ''
    }
  } finally {
    isSending.value = false
    // Saved attachments with no live websocket echo: refresh the thread ourselves
    if (attachments.length && !chat.isOpen() && roomMembers.value.join(',') === members.join(',')) {
      void getChatHistory(false)
    }
  }
}

const selectAttachment = () => {
  attachmentInput.value?.click()
}

const onAttachmentSelected = (e: Event) => {
  const input = e.target as HTMLInputElement
  // copy before resetting: clearing `value` empties `input.files`
  const files = Array.from(input.files || [])
  // reset so picking the same file again still fires `change`
  input.value = ''
  if (!selectedMessageInfo.value) return

  stageComposerFiles(files)
  // ready to type the accompanying message
  nextTick(() => messageInput.value?.focus())
}

const buildRecipientOptions = (candidates: CandidateListItem[], recruiters: RecruiterListItem[]) => {
  const opts: SelectValue[] = []

  // candidates
  candidates.forEach(item => {
    const c = item?.Candidate
    const email = c?.email
    if (!email) return

    const name = `${c?.firstName || ''} ${c?.lastName || ''}`.trim()
    opts.push({
      label: name ? `${name} (${email})` : String(email),
      value: String(email),
    })
  })

  // recruiters
  recruiters.forEach(item => {
    const email = item?.recInfo?.[0]?.recruiterEmail
    if (!email) return

    const fallbackName = item?.recInfo?.[0]?.recContact
    const name = `${item?.firstName || ''} ${item?.lastName || ''}`.trim() || fallbackName || ''
    opts.push({
      label: name ? `${name} (${email})` : String(email),
      value: String(email),
    })
  })

  // de-dupe and avoid selecting yourself
  const selfEmail = (authStore.userEmail || chat.fromEmail || '').toLowerCase()
  const map = new Map<string, SelectValue>()
  opts.forEach(o => {
    const key = String(o.value || '').toLowerCase()
    if (!key) return
    if (selfEmail && key === selfEmail) return
    if (!map.has(key)) map.set(key, o)
  })

  return Array.from(map.values()).sort((a, b) => String(a.label).localeCompare(String(b.label)))
}

const loadRecipients = async () => {
  isLoadingRecipients.value = true
  try {
    const [candidates, recruiters] = await Promise.all([
      inboxStore.getCandidatesList().catch(() => [] as CandidateListItem[]),
      inboxStore.getRecruiterList().catch(() => [] as RecruiterListItem[]),
    ])

    recipientOptions.value = buildRecipientOptions(candidates, recruiters)
  } finally {
    isLoadingRecipients.value = false
  }
}

const openNewMessageDialog = () => {
  newMessageReceiver.value = ''
  newMessageText.value = ''
  clearNewMessagePendingAttachments()

  // Open immediately — don't block the modal while fetching.
  showNewMessagePopup.value = true

  // If we already have options (or store-cached lists), we can keep them.
  // Otherwise load in the background.
  if (!recipientOptions.value.length) {
    void loadRecipients()
  }
}

const closeNewMessagePopup = () => {
  showNewMessagePopup.value = false
  clearNewMessagePendingAttachments()
}

const pendingNewMessageReceiver = ref<string | null>(null)

const canSendNewMessage = computed(
  () =>
    Boolean(newMessageReceiver.value) &&
    !isSendingNewMessage.value &&
    (Boolean(newMessageText.value.trim()) || newMessagePendingAttachments.value.length > 0),
)

// Same order as the composer: attachments upload first, then the text goes out as its own message.
const sendNewMessage = async () => {
  if (!canSendNewMessage.value) return
  const to = newMessageReceiver.value.trim()
  const text = newMessageText.value.trim()
  const from = authStore.userEmail || chat.fromEmail
  const members = [from || '', to]
  const attachments = newMessagePendingAttachments.value.slice()

  if (!chat.isOpen()) {
    showWarning({ message: t('global.inbox.connectionLost') })
    return
  }

  isSendingNewMessage.value = true
  // join explicit room for new message
  chat.join(to, members)
  try {
    for (const a of attachments) {
      let res: ChatAttachmentResponse
      try {
        res = await inboxStore.uploadAttachment({ file: a.file, roomMembers: members })
      } catch {
        // store already showed the warning
        return
      }
      removeNewMessagePendingAttachment(a.id)
      // The upload already saved the message; attachBool only delivers it live (the backend won't save it again)
      chat.send({
        message: res.attachmentLink,
        isMsg: true,
        attachBool: true,
        datetime: new Date(),
        recipients: members,
      })
    }

    if (text) {
      chat.send({ message: text, isMsg: true, subject: '', datetime: new Date(), recipients: members })
    }

    pendingNewMessageReceiver.value = to
    showNewMessagePopup.value = false
  } finally {
    isSendingNewMessage.value = false
  }
}

const delChatHistory = async () => {
  if (!roomMembers.value.length) return
  const res = await confirm({
    type: 'confirm',
    title: t('global.inbox.deleteHistoryTitle'),
    message: t('global.inbox.deleteHistoryMessage'),
  })
  if (!res.accepted) return

  await inboxStore.deleteChatGroup(roomMembers.value)
  // reset
  clearPendingAttachments()
  chats.value = []
  toEmail.value = ''
  roomMembers.value = []
  selectedMessage.value = null
  selectedMessageInfo.value = null
  openMessageMenu.value = false

  // refresh list
  await getMessages()
}

const timeline = computed<TimelineItem[]>(() => {
  const from = authStore.userEmail || chat.fromEmail
  const items: TimelineItem[] = []

  let lastDayKey: string | null = null
  chats.value.forEach(m => {
    const dayKey = dayjs(m.createdDate).format('YYYY-MM-DD')
    if (dayKey !== lastDayKey) {
      // Avoid relying on the optional `calendar` Dayjs plugin
      const created = $dayjs(m.createdDate).startOf('day')
      const today = $dayjs().startOf('day')
      const diffDays = today.diff(created, 'day')

      const label =
        diffDays === 0
          ? t('global.inbox.today')
          : diffDays === 1
            ? t('global.inbox.yesterday')
            : diffDays > 1 && diffDays <= 7
              ? t('global.inbox.lastWeekday', { day: weekdayName(created.toDate()) })
              : created.format('DD/MM/YYYY')
      items.push({ type: 'day', key: `day-${dayKey}`, label })
      lastDayKey = dayKey
    }

    items.push({
      type: 'msg',
      key: `msg-${m.id}`,
      isMine: m.fromEmail === from,
      message: m,
    })
  })

  return items
})

onMounted(async () => {
  await getMessages()

  // select from query or latest
  const qEmail = typeof route.query.email === 'string' ? decodeURIComponent(route.query.email) : ''
  if (qEmail) {
    await messageSelectedByEmail(qEmail)
  } else if (filteredMessages.value.length) {
    await messageSelectedByEmail(filteredMessages.value[0].userEmail)
  }

  // websocket handlers — registered via setHandlers so they survive socket
  // replacement (re-login, auto-reconnect).
  chat.setHandlers({
    onOpen: () => {
      if (toEmail.value && roomMembers.value.length) chat.join(toEmail.value, roomMembers.value)
    },
    onMessage: async event => {
      const message = JSON.parse(event.data)
      if (!message?.msg) return

      // backend payload isn't consistent across environments:
      // sometimes it uses `recev`, sometimes `recipient` and it can be a string or string[]
      const rawRecipient = message?.recev ?? message?.recipient
      const recipients: string[] = Array.isArray(rawRecipient)
        ? rawRecipient.filter(Boolean)
        : rawRecipient
          ? [rawRecipient]
          : []

      // ack
      chat.receive({
        fromEmail: message.username,
        recipient: recipients,
        isMsg: true,
      })

      if (message.username !== authStore.userEmail) {
        showSuccess({ message: t('global.inbox.newMessageFrom', { sender: message.username }) })
      }

      // refresh list and history
      await getMessages(false)

      // if a new message was initiated, auto-select that conversation when it appears
      if (pendingNewMessageReceiver.value) {
        const shouldSelect =
          message?.username === pendingNewMessageReceiver.value || recipients.includes(pendingNewMessageReceiver.value)

        if (shouldSelect) {
          await messageSelectedByEmail(pendingNewMessageReceiver.value)
          pendingNewMessageReceiver.value = null
          return
        }
      }

      if (selectedMessageInfo.value) {
        await getChatHistory(false)
      }
    },
  })
})
</script>
