import dayjs from '#build/dayjs.imports.mjs'
import { isAxiosError } from 'axios'
import { candidateManagementRepository } from '~/repository/candidateManagement'
import { jobcodeRepository } from '~/repository/jobcode'
import type { CandidateDetailsResponse } from '~/ts/types/candidate.types'
import type {
  AppliedListItem,
  SharedCandidatesResponse,
  Comment,
  VideoAnswer,
  CommentPayload,
  UpdateCommentPayload,
  CandidateStatus,
  SetStatusPayload,
  StatusMailPreview,
  StatusMailPreviewPayload,
  InviteList,
  InviteListCandidate,
  CompanyCandidateProfile, // <-- add import
} from '~/ts/types/candidateManagement.types'

export const useCandidateManagementStore = defineStore('candidateManagementStore', () => {
  const candidateManagement = candidateManagementRepository()
  const JC = jobcodeRepository()
  const sharedCandidatesList = ref<SharedCandidatesResponse>()
  const { recruiterInfo } = useRecruiterStore()
  const companyCandidates = ref<CompanyCandidateProfile[]>([])
  const list = ref<Partial<CandidateDetailsResponse> & Record<string, any>[]>([])
  const sortedList = ref<Partial<CandidateDetailsResponse> & Record<string, any>[]>([])
  const sortOption = ref<string>('latest')
  const aiScoreMap = ref<Record<string, number>>({})
  const inviteList = ref<InviteList[]>([])
  const [isLoading, setLoading] = useToggle()
  const { showWarning } = useMetruToast()

  const statusOptions = {
    sentReminder: 'Reminder Sent',
    recruiterCancelled: 'Canceled by Recruiter',
    candidateCancelled: 'Canceled by Candidate',
    interviewDone: 'Interview Done',
  }

  // Add status list state
  const candidateStatuses = ref<CandidateStatus[]>([])

  // Add async function to fetch statuses
  const fetchCandidateStatuses = async () => {
    try {
      const response = await candidateManagement.statusList()
      candidateStatuses.value = response.data
      return candidateStatuses.value
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getCompanyCandidates = async (companyId: string) => {
    try {
      const response = await candidateManagement.getBothCandidateList(companyId)
      companyCandidates.value = response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const addRefrence = async (data: { candidateEmail: string; internalReference: string }) => {
    try {
      await candidateManagement.addReference(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message: 'There is a warning' })
        throw e
      }
    }
  }

  const getSharedCandidates = async (email: string, bookingId: string) => {
    try {
      setLoading(true)
      const response = await candidateManagement.getSharedCandidates(email, bookingId)
      sharedCandidatesList.value = response.data
      return sharedCandidatesList
    } catch (error) {
      console.error(error)
      // v1 surfaced a dead/expired link to the recipient; rethrow so the page can.
      sharedCandidatesList.value = undefined
      throw error
    } finally {
      // Was only reset on the happy path, so a failed lookup pinned the skeletons on.
      setLoading(false)
    }
  }

  const updateStatus = (email: string, statusId: number) => {
    try {
      const updatedList = [...sortedList.value]

      const can = updatedList.find(candidate => candidate.appliedListItem.candidate[0].email === email)
      can!.appliedListItem.canStatus = statusId
      sortedList.value = updatedList
    } catch (e) {
      console.error(e)
    }
  }

  const removeApplicant = (email: string) => {
    const updatedList = sortedList.value.filter(applicant => applicant.userEmail !== email)
    sortedList.value = updatedList
  }

  const getJobCodeAppliedCandidateComments = async (companyId: string, bookingId: string, candidateEmail: string) => {
    try {
      const response = await candidateManagement.getJobCodeAppliedCandidateComments(
        bookingId,
        companyId,
        candidateEmail,
      )
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  // Set when the one-call route answers 404 (the Swift jobcode service has no such route), so the
  // rest of the session goes straight to the per-candidate calls instead of asking again.
  let bookingCommentsUnavailable = false

  // One `{ candidate, comments }` entry per applicant, in the order of `emails`: the shape
  // mapAppliedList expects. Tries the single booking-wide call first (Backend/jobcodev2), which
  // returns the same rows as the per-candidate call plus `candidateEmail`. On any failure it falls
  // back to one call per applicant, exactly as before.
  const getCommentsForCandidates = async (companyId: string, bookingId: string, emails: string[]) => {
    if (!bookingCommentsUnavailable) {
      try {
        const { data } = await candidateManagement.getBookingComments(bookingId, companyId)
        if (Array.isArray(data)) {
          const byCandidate = new Map<string, Comment[]>()
          for (const { candidateEmail, ...comment } of data) {
            const rows = byCandidate.get(candidateEmail)
            if (rows) rows.push(comment)
            else byCandidate.set(candidateEmail, [comment])
          }
          // A candidate with no row gets [], which is what the per-candidate call returns.
          return emails.map(email => ({ candidate: email, comments: byCandidate.get(email) ?? [] }))
        }
      } catch (e) {
        if (isAxiosError(e) && e.response?.status === 404) bookingCommentsUnavailable = true
        console.warn('Booking-wide comments unavailable, loading them per candidate', e)
      }
    }
    return Promise.all(
      emails.map(async email => ({
        candidate: email,
        comments: await getJobCodeAppliedCandidateComments(companyId, bookingId, email),
      })),
    )
  }

  const getCandidateAnswers = async (companyId: string, bookingId: string) => {
    try {
      const response = await candidateManagement.getCandidateAnswers(bookingId, companyId)
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const sendComment = async (data: CommentPayload) => {
    try {
      const response = await candidateManagement.sendComment(data)
      addNote(response.data, data.candidateEmail)
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const addNote = (newNote: Comment, email: string) => {
    const candidateApplicationIndx = sortedList.value.findIndex(application => application.userEmail === email)
    const application = sortedList.value[candidateApplicationIndx]
    // A note can now be saved without stars. Only a *rated* note takes the
    // rating over from the earlier ones — an unrated one leaves them, and the
    // headline rating, exactly as they were. Without this guard adding a plain
    // remark would blank a rating the team already gave, and the next reload
    // would bring it back (mapAppliedList folds the comments with Math.max),
    // so the panel would contradict itself.
    const isRated = (newNote.rating ?? 0) > 0
    const comments = isRated
      ? application.comments.comments.map((cmnt: any) => ({
          ...cmnt,
          rating: 0,
        }))
      : [...application.comments.comments]
    const updatedApplication = {
      ...application,
      comments: {
        ...application.comments,
        comments: [
          ...comments,
          {
            ...newNote,
            recruiterInfo: [
              {
                firstName: recruiterInfo?.firstName,
                lastName: recruiterInfo?.lastName,
                recInfo: [{ profilePic: recruiterInfo?.profilePic }],
              },
            ],
          },
        ],
      },
      rating: isRated ? newNote.rating : application.rating || 0,
    }
    sortedList.value[candidateApplicationIndx] = updatedApplication
    sortedList.value = [...sortedList.value]
  }

  const updateComment = async (data: UpdateCommentPayload) => {
    try {
      const payload = { ...data }
      delete payload.candidateEmail
      const response = await candidateManagement.updateComment(payload)
      const candidateApplicationIndx = sortedList.value.findIndex(
        application => application.userEmail === data.candidateEmail,
      )
      const application = sortedList.value[candidateApplicationIndx]
      const commentIndx = application.comments.comments.findIndex(
        (comment: any) => (comment._id?.$oid || comment.id) === data.commentId,
      )
      application.comments.comments[commentIndx] = {
        ...application.comments.comments[commentIndx],
        rating: data.rating,
        comments: data.comments,
        updated: true,
        dateTime: response.data.dateTime,
      }
      // Same fold deleteComment/mapAppliedList use — without it the stars beside
      // the candidate's name kept the pre-edit value until the page was reloaded.
      application.rating = application.comments.comments.reduce(
        (acc: number, curr: Comment) => Math.max(acc, curr.rating || 0),
        0,
      )
      sortedList.value[candidateApplicationIndx] = application

      sortedList.value = [...sortedList.value]
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const deleteComment = async (data: Parameters<typeof candidateManagement.deleteComment>[0]) => {
    try {
      const response = await candidateManagement.deleteComment(data)
      const candidateApplicationIndx = sortedList.value.findIndex(
        application => application.userEmail === data.candidateEmail,
      )
      const application = sortedList.value[candidateApplicationIndx]
      console.log('application', application)
      const commentIndx = application.comments.comments.findIndex(
        (comment: any) => (comment._id?.$oid || comment.id) === data.commentId,
      )

      application.comments.comments.splice(commentIndx, 1)
      application.rating = application.comments.comments.reduce(
        (acc: number, curr: Comment) => Math.max(acc, curr.rating),
        0,
      )

      sortedList.value[candidateApplicationIndx] = { ...application }
      sortedList.value = [...sortedList.value]
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getAppliedList = async (companyId: string, bookingId: string, getListOnly: boolean = false) => {
    try {
      if (getListOnly) {
        const response = await candidateManagement.getAppliedList(bookingId, companyId)
        return response.data
      }
      // The video answers need only the booking, not the applied list: fetch them alongside it.
      // The comments need the applicants' emails, so they follow the list.
      const [response, answers] = await Promise.all([
        candidateManagement.getAppliedList(bookingId, companyId),
        getCandidateAnswers(companyId, bookingId),
      ])
      const _comments = await getCommentsForCandidates(
        companyId,
        bookingId,
        response.data.map((item: AppliedListItem) => item.candidate[0].email),
      )

      const mappedAnswers = answers.reduce((acc: Record<string, any>, curr: VideoAnswer) => {
        curr.videoFile = curr.videoFile.replace('_before', '')
        curr.videoFile = curr.videoFile.substring(0, curr.videoFile.lastIndexOf('.')) + '.mp4'
        if (acc[curr.candidateEmail]) {
          acc[curr.candidateEmail][curr.questionNo] = curr
        } else {
          acc[curr.candidateEmail] = {}
          acc[curr.candidateEmail][curr.questionNo] = curr
        }
        return acc
      }, {})

      mapAppliedList(response.data, _comments, mappedAnswers)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const inviteCandidateToJob = async (data: any) => {
    try {
      const response = await candidateManagement.inviteCandidatesToJob(data)
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const deleteInvite = async (bookingId: string, email: string) => {
    try {
      await candidateManagement.deleteRecruiterInvite(email, bookingId)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const sendReminder = async (data: any) => {
    try {
      await candidateManagement.sendReminder(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const cancelInvite = async (bookingId: string, email: string) => {
    try {
      await candidateManagement.cancelRecruiterInvite(email, bookingId)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const deleteApplicant = async (bookingId: number, candidateEmail: string) => {
    try {
      await candidateManagement.deleteApplicant({ bookingId, candidateEmail })
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const getInvitedCandidateList = async (bookingId: string, noAuth = false) => {
    try {
      const response = await candidateManagement.getInvitedCandidateList(bookingId, noAuth)

      const list = mapStatusAndInviteDate(response.data ?? [])
      inviteList.value = list ?? []
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  interface MongoDate {
    $date: string
  }

  const getDateFromMongo = (mongoDate?: MongoDate): Date | undefined => {
    return mongoDate?.$date ? new Date(mongoDate.$date) : undefined
  }

  const isFutureDate = (date: Date): boolean => {
    return date > new Date()
  }

  const mapStatusAndInviteDate = (list: InviteList[]) => {
    try {
      // No-data responses can be `[]` or `[{ candidateList: [] }]`. Without this
      // guard, `list[0].candidateList.forEach` throws, the error is swallowed,
      // and `inviteList` retains the previous JC's data.
      if (!list?.[0]?.candidateList?.length) return list ?? []
      list[0].candidateList.forEach(invite => {
        // 1. Determine Status
        for (const key in statusOptions) {
          if (Object.prototype.hasOwnProperty.call(statusOptions, key) && invite[key as keyof InviteListCandidate]) {
            invite.status = statusOptions[key as keyof typeof statusOptions]
            // Assuming only one status can apply, if multiple, you'd need a priority
            break // Exit loop once status is found
          }
        }

        if (!invite.status && invite.emailSent && invite.emailSent.length > 0) {
          const lastEmail = invite.emailSent[invite.emailSent.length - 1]
          invite.status = `Email-${lastEmail.emailNumber}`
        } else if (!invite.status) {
          invite.status = 'Unknown Status' // Default if no other status applies
        }

        // 2. Process Dates and Reminders
        let origInvDateISO: string | undefined
        let invDateFormatted: string | undefined
        let lastReminderDateObj: Date | undefined
        let resentDateISO: string | undefined
        let resentMailCheck: boolean = false // Default to false

        const hasEmailSent = invite.emailSent && invite.emailSent.length > 0
        const hasRequestAttempt = invite.requestAttemptList && invite.requestAttemptList.length > 0

        if (hasEmailSent) {
          const firstEmailSent = invite.emailSent![0]
          const lastEmailSent = invite.emailSent![invite.emailSent!.length - 1]

          origInvDateISO = firstEmailSent.emailDate?.$date
          if (origInvDateISO) {
            invDateFormatted = dayjs(origInvDateISO).format('YYYY-MM-DD')
          }

          // Handle last reminder date logic
          if (invite.sentReminder && lastEmailSent.emailNumber === 4) {
            lastReminderDateObj = getDateFromMongo(lastEmailSent.emailDate)
            if (lastReminderDateObj) {
              const reminderCheckDate = dayjs(lastReminderDateObj).add(48, 'hour').toDate()
              invite.sentReminder = isFutureDate(reminderCheckDate) // Update sentReminder based on new logic
            }
          }

          // Handle resend date logic
          resentDateISO = lastEmailSent.resendDate?.$date
          if (resentDateISO) {
            const resentDateObj = new Date(resentDateISO)
            const addedResentCheckDate = dayjs(resentDateObj).add(8, 'hour').toDate()
            resentMailCheck = isFutureDate(addedResentCheckDate)
          }
        } else if (hasRequestAttempt) {
          const firstRequestAttempt = invite.requestAttemptList![0]
          origInvDateISO = firstRequestAttempt.requestDate.$date
          if (origInvDateISO) {
            invDateFormatted = dayjs(origInvDateISO).format('YYYY-MM-DD')
          }
        }

        // 3. Assign Properties to Invite Object
        invite.resentMail = resentMailCheck // True means show checkmark to prevent user to resend email again
        invite.origInvDate = origInvDateISO
        invite.invitationDate = invDateFormatted
        invite.lastReminderDate = lastReminderDateObj || '' // Ensure it's Date or empty string
        invite.resentDate = resentDateISO
      })
      console.log('mapped list', list)
      return list
    } catch (e) {
      throw e
    }
  }

  // Throws on failure (after a warning toast) so the caller can show its own error state.
  const getStatusMailPreview = async (data: StatusMailPreviewPayload): Promise<StatusMailPreview> => {
    try {
      const response = await candidateManagement.getStatusMailPreview(data)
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

  const setStatus = async (data: SetStatusPayload) => {
    try {
      const response = await candidateManagement.setStatus(data)
      return response
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const grantOrDeclineAttemptRequest = async (data: any) => {
    try {
      const response = await JC.grantOrDeclineAttemptRequest(data)
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const mapAppliedList = (
    updatedList: AppliedListItem[],
    allComments: { candidate: string; comments: Comment[] }[],
    answers: Record<string, Record<string, VideoAnswer>>,
  ) => {
    const mappedList = updatedList.map(item => {
      const candidate = item.candidate?.[0]
      const canInfo = candidate?.canInfo?.[0]
      const commentsOnCandidate = allComments.find(comment => comment.candidate === candidate.email)
      const rating = commentsOnCandidate?.comments.reduce((acc, curr) => Math.max(acc, curr.rating), 0)
      return {
        // Top-level fields
        userFirstName: canInfo?.userFirstName || candidate?.firstName || '',
        userLastName: canInfo?.userLastName || candidate?.lastName || '',
        cProfilePic: canInfo?.cProfilePic || item.candidateProfilePic || '',
        cProfileVideo: item.video_path || '',
        canInfo: candidate?.canInfo || [],
        userEmail: candidate?.email || '',
        cAddress: canInfo?.cAddress || '',
        profession: canInfo?.profession || '',
        cProfileView: canInfo?.cProfileView,
        cTelephone: canInfo?.cTelephone || '',
        candidateDOB: canInfo?.candidateDOB || '',
        careerStage: canInfo?.careerStage || '',
        company: canInfo?.company || '',
        interCourseofStudies: canInfo?.interCourseofStudies || '',
        universityName: canInfo?.universityName || '',
        interHigestGraduation: canInfo?.interHigestGraduation || '',
        preferdTypeOfHiring: canInfo?.preferdTypeOfHiring || '',
        candidateNationality: canInfo?.candidateNationality || '',
        profileSharing: canInfo?.profileSharing ?? false,
        comments: commentsOnCandidate,
        answers: answers[candidate.email],
        rating: rating,
        precireData: item.PrecireData,
        appliedDate: item.jobadAppliedDate.$date || item.jobcodeAppliedDate.$date,

        // Add any other fields from AppliedListItem that may be needed
        _id: {
          $oid: candidate?._id?.$oid,
        },
        email: candidate?.email,
        lastName: candidate?.lastName,
        defaultLanguage: candidate?.defaultLanguage,
        isAuthProvider: candidate?.isAuthProvider,

        // Optionally, include the original AppliedListItem for reference
        appliedListItem: item,
      }
    })

    list.value = mappedList
    sortList(sortOption.value)
  }

  const setAiScoreMap = (map: Record<string, number>) => {
    aiScoreMap.value = map || {}
    if (sortOption.value === 'aiRanking') sortList('aiRanking')
  }

  // Add a method to sort the list based on sortOption
  const sortList = (option: string = 'latest') => {
    sortOption.value = option
    let sorted = [...list.value]
    switch (option) {
      case 'latest':
        sorted.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())
        break
      case 'oldest':
        sorted.sort((a, b) => new Date(a.appliedDate).getTime() - new Date(b.appliedDate).getTime())
        break
      case 'highestRatings':
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0))
        break
      case 'lowestRatings':
        sorted.sort((a, b) => (a.rating || 0) - (b.rating || 0))
        break
      case 'aiRanking':
        sorted.sort((a, b) => {
          const scoreA = aiScoreMap.value[a.userEmail]
          const scoreB = aiScoreMap.value[b.userEmail]
          const hasA = typeof scoreA === 'number' && Number.isFinite(scoreA)
          const hasB = typeof scoreB === 'number' && Number.isFinite(scoreB)
          if (hasA && hasB) return scoreB - scoreA
          if (hasA) return -1
          if (hasB) return 1
          return 0
        })
        break
      case 'new': // Status-New (status_id: 0)
        sorted = sorted.filter(item => item.appliedListItem?.canStatus === 0)
        break
      case 'inReview': // Status-Screening (status_id: 1)
        sorted = sorted.filter(item => item.appliedListItem?.canStatus === 1)
        break
      case 'interview': // Status-Interview (status_id: 2)
        sorted = sorted.filter(item => item.appliedListItem?.canStatus === 2)
        break
      case 'accepted': // Status-Accepted (status_id: 3)
        sorted = sorted.filter(item => item.appliedListItem?.canStatus === 3)
        break
      case 'denied': // Status-Denied (status_id: 4)
        sorted = sorted.filter(item => item.appliedListItem?.canStatus === 4)
        break
      // If you want to add Declined (status_id: 5), add here
      default:
        break
    }
    sortedList.value = sorted
  }

  return {
    isLoading,
    sharedCandidatesList,
    getSharedCandidates,
    getAppliedList,
    list,
    deleteInvite,
    grantOrDeclineAttemptRequest,
    sortedList,
    sendReminder,
    inviteCandidateToJob,
    sortOption,
    getInvitedCandidateList,
    sortList,
    removeApplicant,
    deleteApplicant,
    inviteList,
    cancelInvite,
    deleteComment,
    updateStatus,
    updateComment,
    sendComment,
    addRefrence,
    candidateStatuses,
    fetchCandidateStatuses,
    setStatus,
    getStatusMailPreview,
    getCompanyCandidates,
    companyCandidates,
    aiScoreMap,
    setAiScoreMap,
  }
})
