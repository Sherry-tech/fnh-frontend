import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useEmailStore = defineStore('email', () => {
  const { $apiV1 } = useNuxtApp()
  const emails = ref([])
  const email = ref(null)

  const getEmailList = async () => {
    try {
      const response = await $apiV1({
        method: 'GET',
        url: '/metru/v3/imap/email/list',
      })
      emails.value = response.data
    } catch (error) {
      console.error('Error fetching email list:', error)
    }
  }

  const sendEmail = async (data: FormData) => {
    try {
      await $apiV1({
        method: 'POST',
        url: '/metru/v3/imap/smtp/send',
        data,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    } catch (error) {
      console.error('Error sending email:', error)
    }
  }

  const deleteEmail = async (data: { name: string; message_id: string }) => {
    try {
      await $apiV1({
        method: 'GET',
        url: `/metru/v3/imap/delete/${data.name}/${data.message_id}`,
      })
    } catch (error) {
      console.error('Error deleting email:', error)
    }
  }

  const getEmail = async (data: { email: string; message_id: string }) => {
    try {
      const response = await $apiV1({
        method: 'GET',
        url: `/metru/v3/imap/read/${data.email}/${data.message_id}`,
      })
      email.value = response.data
    } catch (error) {
      console.error('Error fetching email:', error)
    }
  }

  return {
    emails,
    email,
    getEmailList,
    sendEmail,
    deleteEmail,
    getEmail,
  }
})
