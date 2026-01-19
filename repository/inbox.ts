import type {
  CandidateListItem,
  ChatHistoryResponse,
  ChatListResponse,
  RecruiterListItem,
} from '~/ts/types/inbox.types'

export const inboxRepository = ({ $apiV2 } = useNuxtApp()) => ({
  getChatList() {
    return $apiV2<ChatListResponse[]>({
      method: 'GET',
      url: '/inbox/chatgrouplist',
    })
  },
  getChatHistory(data: string[]) {
    return $apiV2<ChatHistoryResponse>({
      method: 'POST',
      url: '/inbox/chathistory',
      data: {
        memberEmail: data,
      },
    })
  },
  updateSeen(data: string[]) {
    return $apiV2({
      method: 'POST',
      url: '/inbox/seenflag',
      data: {
        memberEmail: data,
      },
    })
  },
  getCandidatesList() {
    return $apiV2<CandidateListItem[]>({
      method: 'GET',
      url: '/inbox/candidatelist',
    })
  },
  getRecruiterList() {
    return $apiV2<RecruiterListItem[]>({
      method: 'GET',
      url: '/inbox/recruiterlist',
    })
  },
  deleteChatGroup(data: string[]) {
    return $apiV2({
      method: 'POST',
      url: '/inbox/chatgroupdelete',
      data: {
        memberEmail: data,
      },
    })
  },
})
