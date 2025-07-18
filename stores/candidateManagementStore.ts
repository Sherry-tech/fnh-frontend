import { isAxiosError } from 'axios'
import { candidateManagementRepository } from '~/repository/candidateManagement'
import type { CandidateDetailsResponse } from '~/ts/types/candidate.types'
import type {
  AppliedListItem,
  SharedCandidatesResponse,
  Comment,
  VideoAnswer,
  CommentPayload,
  UpdateCommentPayload,
  CandidateStatus, // <-- add import
} from '~/ts/types/candidateManagement.types'

export const useCandidateManagementStore = defineStore('candidateManagementStore', () => {
  const candidateManagement = candidateManagementRepository()
  const sharedCandidatesList = ref<SharedCandidatesResponse>()
  const { recruiterInfo } = useRecruiterStore()
  const list = ref<Partial<CandidateDetailsResponse> & Record<string, any>[]>([])
  const sortedList = ref<Partial<CandidateDetailsResponse> & Record<string, any>[]>([])
  const sortOption = ref<string>('latest')
  const [isLoading, setLoading] = useToggle()
  const { showWarning } = useMetruToast()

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

  const getSharedCandidates = async (email: string, bookingId: string) => {
    try {
      setLoading(true)
      const response = await candidateManagement.getSharedCandidates(email, bookingId)
      sharedCandidatesList.value = response.data
      setLoading(false)
      return sharedCandidatesList
    } catch (error) {
      console.error(error)
    }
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
    const candidateApplicationIndx = list.value.findIndex(application => application.userEmail === email)
    console.log('application index', candidateApplicationIndx)

    const application = list.value[candidateApplicationIndx]
    application.comments.comments.forEach((cmnt: any) => {
      cmnt.rating = 0
    })

    application.comments.comments.push({
      ...newNote,
      recruiterInfo: [
        {
          firstName: recruiterInfo?.firstName,
          lastName: recruiterInfo?.lastName,
          recInfo: [{ profilePic: recruiterInfo?.profilePic }],
        },
      ],
    })
    list.value[candidateApplicationIndx] = application
    list.value = [...list.value]
  }

  const updateComment = async (data: UpdateCommentPayload) => {
    try {
      const payload = { ...data }
      delete payload.candidateEmail
      const response = await candidateManagement.updateComment(payload)
      const candidateApplicationIndx = list.value.findIndex(
        application => application.userEmail === data.candidateEmail,
      )
      const application = list.value[candidateApplicationIndx]
      const commentIndx = application.comments.comments.findIndex((comment: any) => comment._id.$oid === data.commentId)
      application.comments.comments[commentIndx] = {
        ...application.comments.comments[commentIndx],
        rating: data.rating,
        comments: data.comments,
        updated: true,
        dateTime: response.data.dateTime,
      }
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
      const candidateApplicationIndx = list.value.findIndex(
        application => application.userEmail === data.candidateEmail,
      )
      const application = list.value[candidateApplicationIndx]
      const commentIndx = application.comments.comments.findIndex(
        (comment: any) => comment._id.$oid || comment.id === data.commentId,
      )
      application.comments.comments.splice(commentIndx, 1)
      list.value[candidateApplicationIndx] = application
      list.value = [...list.value]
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

  const getAppliedList = async (companyId: string, bookingId: string) => {
    try {
      const response = await candidateManagement.getAppliedList(bookingId, companyId)

      const _comments = await Promise.all(
        response.data.map(async (item: AppliedListItem) => {
          const email = item.candidate[0].email
          const comments = await getJobCodeAppliedCandidateComments(companyId, bookingId, email)
          return {
            candidate: email,
            comments: comments,
          }
        }),
      )

      const answers = await getCandidateAnswers(companyId, bookingId)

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

  const setStatus = async (data: any) => {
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
    sortList()
  }

  // Add a method to sort the list based on sortOption
  const sortList = (option: string = 'latest') => {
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
    sortedList,
    sortOption,
    sortList,
    deleteComment,
    updateComment,
    sendComment,
    candidateStatuses,
    fetchCandidateStatuses,
    setStatus,
  }
})
