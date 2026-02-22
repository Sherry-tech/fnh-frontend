import type { EmailListResponse, EmailResponse } from '~/ts/types/email.types'

export const emailRepository = ({ $apiV3 } = useNuxtApp()) => ({
  getEmailList() {
    return $apiV3<EmailListResponse>({
      method: 'GET',
      url: '/imap/email/list',
    })
  },

  sendEmail(data: FormData) {
    return $apiV3({
      method: 'POST',
      url: '/imap/smtp/send',
      data,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  deleteEmail(data: { name: string; message_id: string }) {
    return $apiV3({
      method: 'GET',
      url: `/imap/delete/${data.name}/${data.message_id}`,
    })
  },

  getAIReply(data: Record<string, any>) {
    return $apiV3({
      method: 'POST',
      url: '/ai/email/reply',
      data,
    })
  },

  getEmail(data: { email: string; message_id: string }) {
    return $apiV3<EmailResponse>({
      method: 'GET',
      url: `/imap/read/${data.email}/${data.message_id}`,
    })
  },
})
