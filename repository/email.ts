export const emailRepository = ({ $apiV1 } = useNuxtApp()) => ({
  getEmailList() {
    return $apiV1({
      method: 'GET',
      url: '/metru/v3/imap/email/list',
    })
  },

  sendEmail(data: FormData) {
    return $apiV1({
      method: 'POST',
      url: '/metru/v3/imap/smtp/send',
      data,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  deleteEmail(data: { name: string; message_id: string }) {
    return $apiV1({
      method: 'GET',
      url: `/metru/v3/imap/delete/${data.name}/${data.message_id}`,
    })
  },

  getEmail(data: { email: string; message_id: string }) {
    return $apiV1({
      method: 'GET',
      url: `/metru/v3/imap/read/${data.email}/${data.message_id}`,
    })
  },
})
