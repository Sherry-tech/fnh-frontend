import { defineStore } from 'pinia'
import { ref } from 'vue'
import { emailRepository } from '~/repository/email'
import type { EmailListResponse } from '~/ts/types/email.types'

export const useEmailStore = defineStore('email', () => {
  const emails = ref<EmailListResponse>([])
  const email = ref<EmailListResponse | null>(null)
  const repository = emailRepository()

  const getEmailList = async () => {
    try {
      const response = await repository.getEmailList()
      emails.value = mapEmails(response.data)
    } catch (error) {
      console.error('Error fetching email list:', error)
    }
  }

  const mapEmails = (emails: EmailListResponse) => {
    const mappedEmails = emails.map(email => {
      email.status = email.status || 'User'
      email.name = email.sender
      return {
        ...email,
        progress: '',
      }
    })

    return mappedEmails
  }

  const sendEmail = async (data: FormData) => {
    try {
      await repository.sendEmail(data)
    } catch (error) {
      console.error('Error sending email:', error)
    }
  }

  const updateEmailList = (newEmails: EmailListResponse) => {
    emails.value = newEmails
  }

  const deleteEmail = async (data: { name: string; message_id: string }) => {
    try {
      await repository.deleteEmail(data)
    } catch (error) {
      console.error('Error deleting email:', error)
    }
  }

  const getEmail = async (data: { email: string; message_id: string }) => {
    try {
      const response = await repository.getEmail(data)
      email.value = response.data
    } catch (error) {
      console.error('Error fetching email:', error)
    }
  }

  return {
    emails,
    email,
    getEmailList,
    updateEmailList,
    sendEmail,
    deleteEmail,
    getEmail,
  }
})
