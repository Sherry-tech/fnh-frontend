import type { ImapPayload, RecruiterInfo, SmtpPayload } from '~/ts/types/recruiter.types'

export const recruiterRepository = ({ $apiV1, $apiV2, $apiV3 } = useNuxtApp()) => ({
  getInfo() {
    return $apiV1<RecruiterInfo>({
      method: 'GET',
      url: 'registration/recruiter/info',
    })
  },
  updateCompanyInfo(payload: Record<string, any>) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'registration/recruiter/company/update',
    })
  },
  updateCompanyLogo(payload: Record<string, any>) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'registration/recruiter/company/updatelogo',
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  updateProfilePic(payload: Record<string, any>, remove: boolean = false) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: `registration/recruiter/update/profilepic${remove ? '?delete=true' : ''}`,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getCandidateDetailsById(data: Record<string, unknown>) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/findbyid?candidate_id=${data.id}&booking_id=${data.booking_id}`,
    })
  },
  deleteCompanyLogo() {
    return $apiV1({
      method: 'POST',
      url: 'registration/recruiter/company/deletelogo',
    })
  },
  updateImap(payload: ImapPayload) {
    return $apiV3({
      method: 'POST',
      data: payload,
      url: 'imap/config',
    })
  },
  updateSmtp(payload: SmtpPayload) {
    return $apiV3({
      method: 'POST',
      data: payload,
      url: 'imap/smtp/config',
    })
  },
  getImap() {
    return $apiV3({
      method: 'GET',
      url: 'imap/config',
    })
  },
  getSmtp() {
    return $apiV3({
      method: 'GET',
      url: 'imap/smtp/config',
    })
  },
})
