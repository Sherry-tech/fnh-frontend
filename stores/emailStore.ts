import { defineStore } from 'pinia'
import { ref } from 'vue'
import { emailRepository } from '~/repository/email'
import type { EmailListResponse, EmailResponse } from '~/ts/types/email.types'
import useJobManagementStore from './jobManagementStore'
import type { Product } from '~/ts/types/jobManagement.types'

export const useEmailStore = defineStore('email', () => {
  const emails = ref<EmailListResponse>([])
  const email = ref<EmailResponse | null>(null)
  const aiReply = ref('')
  const subjectText = ref('')
  // cached list of active job codes (JCs)
  const activeJC = ref<Product[]>([])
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

  const getActiveJCs = async () => {
    try {
      const response = await JMRepo.getActiveList()
      const JCList: Product[] = []
      response?.forEach((job: Product) => {
        if (job.JobCode.length > 0 && job.JobCode[0] && !job.JobCode[0].expired) {
          JCList.push(job)
        }
      })
      activeJC.value = JCList
      return activeJC.value
    } catch (error) {
      console.error('Error fetching active job cards:', error)
      activeJC.value = []
      return activeJC.value
    }
  }

  // backwards compatibility (older components call getActiveJC)
  const getActiveJC = () => getActiveJCs()

  const deleteEmail = async (data: { name: string; message_id: string }) => {
    try {
      await repository.deleteEmail(data)
    } catch (error) {
      console.error('Error deleting email:', error)
    }
  }

  const getAIReply = async (data: Record<string, any>) => {
    try {
      const res = await repository.getAIReply(data)
      const { subject, body } = parseEmailResponse(res.data.reply_text)
      aiReply.value = body
      subjectText.value = subject
    } catch (error) {
      console.error('Error getting AI reply:', error)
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
    activeJC,
    getEmailList,
    updateEmailList,
    sendEmail,
    getActiveJCs,
    getActiveJC,
    getAIReply,
    aiReply,
    subjectText,
    deleteEmail,
    getEmail,
  }
})
