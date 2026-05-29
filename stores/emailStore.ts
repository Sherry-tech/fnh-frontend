import { defineStore } from 'pinia'
import { ref } from 'vue'
import { emailRepository } from '~/repository/email'
import { candidateManagementRepository } from '~/repository/candidateManagement'
import type { EmailListResponse, EmailResponse } from '~/ts/types/email.types'
import useJobManagementStore from './jobManagementStore'
import { useRecruiterStore } from './recruiterStore'
import type { Product } from '~/ts/types/jobManagement.types'
import type { AppliedListItem, InviteListCandidate } from '~/ts/types/candidateManagement.types'

export const useEmailStore = defineStore('email', () => {
  const emails = ref<EmailListResponse>([])
  const email = ref<EmailResponse | null>(null)
  const aiReply = ref('')
  const subjectText = ref('')
  // cached list of active job codes (JCs)
  const activeJC = ref<Product[]>([])
  const repository = emailRepository()
  const CMRepo = candidateManagementRepository()
  const JMRepo = useJobManagementStore()
  const recruiterStore = useRecruiterStore()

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

  // Returns active JCs the given email has NOT yet completed a Video Interview for.
  // A JC is excluded when EITHER:
  //   - the candidate appears in the recruiter's invited list with `interviewDone: true`
  //     (recruiter invited them and they completed it), OR
  //   - the candidate appears in the applied list (they self-applied via the public
  //     job-interview link, which entails completing the VI — this is what backs
  //     the Candidate Management page).
  const getJCsNotInterviewed = async (senderEmail: string): Promise<Product[]> => {
    const active = await getActiveJCs()
    const target = extractEmail(senderEmail)
    if (!active?.length || !target) return active || []
    const companyId = recruiterStore.recruiterInfo?.corporateInfo?.companyId || ''
    const checks = await Promise.all(
      active.map(async jc => {
        const bookingId = String(jc.bookingId)
        const [invitedRes, appliedRes] = await Promise.all([
          CMRepo.getInvitedCandidateList(bookingId).catch(() => null),
          companyId
            ? CMRepo.getAppliedList(bookingId, companyId).catch(() => null)
            : Promise.resolve(null),
        ])

        const invitedList: InviteListCandidate[] = invitedRes?.data?.[0]?.candidateList ?? []
        const invitedDone = invitedList.some(
          c => extractEmail(c.candidateEmail) === target && c.interviewDone === true,
        )
        if (invitedDone) return null

        const appliedList: AppliedListItem[] = appliedRes?.data ?? []
        const applied = appliedList.some(
          item => extractEmail(item?.candidate?.[0]?.email) === target,
        )
        return applied ? null : jc
      }),
    )
    return checks.filter((jc): jc is Product => jc !== null)
  }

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
    getJCsNotInterviewed,
    getAIReply,
    aiReply,
    subjectText,
    deleteEmail,
    getEmail,
  }
})
