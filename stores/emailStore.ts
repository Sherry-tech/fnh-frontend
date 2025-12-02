import { use } from 'chai'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { emailRepository } from '~/repository/email'
import type { EmailListResponse, EmailResponse } from '~/ts/types/email.types'
import useJobManagementStore from './jobManagementStore'
import type { Product } from '~/ts/types/jobManagement.types'

export const useEmailStore = defineStore('email', () => {
  const emails = ref<EmailListResponse>([])
  const email = ref<EmailResponse | null>(null)
  const repository = emailRepository()
  const JMRepo = useJobManagementStore()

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

  const getActiveJC = async () => {
    try {
      const response = await JMRepo.getActiveList()
      const JCList: Product[] = []
      response?.forEach((job: Product) => {
        if (job.JobCode.length > 0 && job.JobCode[0] && !job.JobCode[0].expired) {
          JCList.push(job)
        }
      })
      return JCList
    } catch (error) {
      console.error('Error fetching active job cards:', error)
    }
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
    getActiveJC,
    deleteEmail,
    getEmail,
  }
})
