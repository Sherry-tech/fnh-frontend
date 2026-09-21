import { isAxiosError } from 'axios'
import { inboxRepository } from '~/repository/inbox'
import type {
  CandidateListItem,
  ChatHistoryResponse,
  ChatListResponse,
  RecruiterListItem,
} from '~/ts/types/inbox.types'

export const useInboxStore = defineStore('inboxStore', () => {
  const inboxRepo = inboxRepository()
  const { showWarning } = useMetruToast()
  const [isLoading, setLoading] = useToggle()

  // Request deduplication for lists we want to fetch only once.
  // This prevents multiple parallel calls from triggering multiple network requests.
  let candidatesListPromise: Promise<CandidateListItem[]> | null = null
  let recruiterListPromise: Promise<RecruiterListItem[]> | null = null

  const chatList = ref<ChatListResponse[]>([])
  const chatHistory = ref<ChatHistoryResponse | null>(null)
  const candidatesList = ref<CandidateListItem[]>([])
  const recruiterList = ref<RecruiterListItem[]>([])

  const getChatList = async () => {
    try {
      setLoading(true)
      const response = await inboxRepo.getChatList()
      chatList.value = response.data
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
      }
      throw e
    } finally {
      setLoading(false)
    }
  }

  const getChatHistory = async (data: Parameters<typeof inboxRepo.getChatHistory>[0]) => {
    try {
      setLoading(true)
      const response = await inboxRepo.getChatHistory(data)
      chatHistory.value = response.data
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
      }
      throw e
    } finally {
      setLoading(false)
    }
  }

  const updateSeen = async (data: Parameters<typeof inboxRepo.updateSeen>[0]) => {
    try {
      await inboxRepo.updateSeen(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
      }
      throw e
    }
  }

  const getCandidatesList = async (opts?: { force?: boolean }) => {
    const force = Boolean(opts?.force)
    if (!force && candidatesList.value.length) return candidatesList.value
    if (!force && candidatesListPromise) return candidatesListPromise

    candidatesListPromise = (async () => {
      try {
        setLoading(true)
        const response = await inboxRepo.getCandidatesList()
        candidatesList.value = response.data
        return response.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
        }
        throw e
      } finally {
        setLoading(false)
        candidatesListPromise = null
      }
    })()

    return candidatesListPromise
  }

  const getRecruiterList = async (opts?: { force?: boolean }) => {
    const force = Boolean(opts?.force)
    if (!force && recruiterList.value.length) return recruiterList.value
    if (!force && recruiterListPromise) return recruiterListPromise

    recruiterListPromise = (async () => {
      try {
        setLoading(true)
        const response = await inboxRepo.getRecruiterList()
        recruiterList.value = response.data
        return response.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
        }
        throw e
      } finally {
        setLoading(false)
        recruiterListPromise = null
      }
    })()

    return recruiterListPromise
  }

  const deleteChatGroup = async (data: Parameters<typeof inboxRepo.deleteChatGroup>[0]) => {
    try {
      await inboxRepo.deleteChatGroup(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
      }
      throw e
    }
  }

  const uploadAttachment = async (data: Parameters<typeof inboxRepo.uploadAttachment>[0]) => {
    try {
      const response = await inboxRepo.uploadAttachment(data)
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
      }
      throw e
    }
  }

  return {
    // state
    isLoading,
    chatList,
    chatHistory,
    candidatesList,
    recruiterList,

    // services
    getChatList,
    getChatHistory,
    updateSeen,
    getCandidatesList,
    getRecruiterList,
    deleteChatGroup,
    uploadAttachment,
  }
})
