import type {
  CandidateListItem,
  ChatAttachmentResponse,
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
  // roomMembers must keep the room's order: chathistory matches `seeMe` by exact array equality
  uploadAttachment(data: { file: File; roomMembers: string[] }) {
    const formData = new FormData()
    formData.append('roomMembers', data.roomMembers.join(','))
    formData.append('attachfile', data.file, data.file.name)
    formData.append('clientDate', new Date().toISOString())
    return $apiV2<ChatAttachmentResponse>({
      method: 'POST',
      url: '/inbox/chatattachment',
      data: formData,
      // $apiV2 defaults to application/json, which makes axios serialize FormData to JSON and drop the file
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
})
