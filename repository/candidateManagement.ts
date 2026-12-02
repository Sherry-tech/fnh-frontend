import type {
  BookingComment,
  CommentPayload,
  SetStatusPayload,
  SharedCandidatesResponse,
  StatusMailPreview,
  StatusMailPreviewPayload,
  UpdateCommentPayload,
} from '~/ts/types/candidateManagement.types'

export const candidateManagementRepository = ({ $apiV2, $apiV1 } = useNuxtApp()) => ({
  getSharedCandidates(email: string, bookingId: string) {
    return $apiV2<SharedCandidatesResponse>({
      method: 'GET',
      url: `/profile/candidate/generateapplicantlink?targetEmail=${email}&bookingId=${bookingId}`,
    })
  },
  getCompanyCandidateList(companyId: string) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/list/bycompany?companyId=${companyId}`,
    })
  },
  getAppliedCandidateList(companyId: string) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/list/bycompany/applicant?companyId=${companyId}`,
    })
  },
  getBothCandidateList(companyId: string) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/list/bycompany/both?companyId=${companyId}`,
    })
  },
  getAppliedList(bookingId: string, companyId: string) {
    return $apiV1({
      method: 'GET',
      url: `/jobcode/bybookingid/appliedlist?bookingid=${bookingId}&companyid=${companyId}`,
    })
  },
  deleteApplicant(data: { bookingId: number; candidateEmail: string }) {
    return $apiV1({
      method: 'POST',
      url: '/jobcode/delete/applicant',
      data: data,
    })
  },
  addReference(data: any) {
    return $apiV2({
      method: 'POST',
      url: '/profile/candidate/add/internalref',
      data,
    })
  },
  getJobCodeAppliedCandidateComments(bookingId: string, companyId: string, candidateEmail: string) {
    return $apiV1({
      method: 'GET',
      url: `/jobcode/bybookingid/appliedcandidate/comments?bookingid=${bookingId}&companyid=${companyId}&candidateemail=${candidateEmail}`,
    })
  },
  // Every candidate's comments on a booking in one call; each row carries `candidateEmail`.
  // Only the NestJS jobcode service (Backend/jobcodev2) has this route. The Swift service answers
  // 404, and the store then falls back to the per-candidate call above.
  getBookingComments(bookingId: string, companyId: string) {
    return $apiV1<BookingComment[]>({
      method: 'GET',
      url: `/jobcode/bybookingid/appliedcandidate/comments/all?bookingid=${bookingId}&companyid=${companyId}`,
    })
  },
  statusList() {
    return $apiV2({
      method: 'GET',
      url: '/candidatemanagement/statuslist',
    })
  },
  // The status-change email as the backend would send it, for the recruiter to review/edit.
  getStatusMailPreview(data: StatusMailPreviewPayload) {
    return $apiV2<StatusMailPreview>({
      method: 'POST',
      url: '/candidatemanagement/statusmail/preview',
      data,
    })
  },
  setStatus(data: SetStatusPayload) {
    return $apiV2({
      method: 'POST',
      url: '/candidatemanagement/setstatus',
      data,
    })
  },
  sendComment(data: CommentPayload) {
    if (data.productType === 'jobad') {
      return $apiV2({
        method: 'POST',
        url: `${data.productType === 'jobad' ? '/jobad' : '/jobcode'}/appliedcandidate/comments`,
        data,
      })
    } else
      return $apiV1({
        method: 'POST',
        url: `${data.productType === 'jobad' ? '/jobad' : '/jobcode'}/appliedcandidate/comments`,
        data,
      })
  },
  saveShareLink(data: any) {
    return $apiV2({
      method: 'POST',
      url: `/profile/candidate/generateapplicantlink`,
      data,
    })
  },
  getShareLink(email: string, booking: string) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/generateapplicantlink?targetEmail=${email}&bookingId=${booking}`,
    })
  },
  sendShareCandidateEmail(data: any) {
    return $apiV2({
      method: 'POST',
      url: `/profile/candidate/email/link`,
      data,
    })
  },
  getSharedCandidateLink(targetEmail: string, bookingId: string) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/generateapplicantlink?targetEmail=${targetEmail}&bookingId=${bookingId}`,
    })
  },
  inviteCandidatesToJob(data: any) {
    return $apiV1({
      method: 'POST',
      url: '/cm/invite/candidate',
      data,
    })
  },
  sendReminder(data: any) {
    return $apiV1({
      method: 'POST',
      url: '/cm/invite/candidate/sendemail',
      data,
    })
  },
  getInvitedCandidateList(bookingId: string, noAuth = false) {
    return $apiV1({
      method: 'GET',
      url: `/cm/invite/candidate/list?bookingId=${bookingId}${noAuth ? '&noAuth=true' : ''}`,
    })
  },
  getCandidateAnswers(bookingId: string, companyId: string) {
    return $apiV1({
      method: 'GET',
      url: `/jobcode/bybookingid/questionwise/videoanswer?bookingid=${bookingId}&companyid=${companyId}`,
    })
  },
  cancelEmailInvite(uniqueId: string) {
    return $apiV2({
      method: 'POST',
      url: '/cm/invite/cancel',
      data: { uniqueId },
    })
  },
  cancelRecruiterInvite(candidateEmail: string, bookingId: string) {
    return $apiV1({
      method: 'POST',
      url: '/cm/invite/candidate/cancel',
      data: { candidateEmail, bookingId },
    })
  },
  deleteRecruiterInvite(candidateEmail: string, bookingId: string) {
    return $apiV1({
      method: 'POST',
      url: '/cm/invite/candidate/cancel',
      data: { candidateEmail, bookingId, isDelete: true },
    })
  },
  updateComment(data: UpdateCommentPayload) {
    return $apiV1({
      method: 'POST',
      url: '/jobcode/appliedcandidate/comments/update',
      data: data,
    })
  },
  deleteComment(data: { bookingId: string; commentId: string; candidateEmail: string }) {
    return $apiV1({
      method: 'POST',
      url: '/jobcode/appliedcandidate/comments/delete',
      data: { bookingId: data.bookingId, commentId: data.commentId },
    })
  },
})
