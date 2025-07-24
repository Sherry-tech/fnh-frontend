import type {
  InterviewTrackingData,
  InterviewTrackingDataParams,
  Jobcode,
  JobcodeOptinParams,
  JobcodeRequestParams,
  JobcodeResponse,
  TrimmingInformationPayload,
} from '~/ts/types/jobcode.types'

export const jobcodeRepository = ({ $apiV1 } = useNuxtApp()) => ({
  getJobcodeById(params: JobcodeRequestParams) {
    return $apiV1<JobcodeResponse>({
      method: 'GET',
      url: `/jobcode/findbyid?id=${params.id}${params.uniqueId ? `&uniqueid=${params.uniqueId}` : ``}&noauth=true`,
    })
  },
  getJobcodeByBookngId(bookingId: string) {
    return $apiV1<Jobcode[]>({
      method: 'GET',
      url: `/jobcode/getbybookingid?bookingId=${bookingId}`,
    })
  },
  saveOptin(params: JobcodeOptinParams) {
    return $apiV1<InterviewTrackingData>({
      method: 'GET',
      url: `jc/track/interview/ra/optin?bookingId=${params.bookingId}&candidateEmail=${params.email}`,
    })
  },
  requestAttempt(params: InterviewTrackingDataParams) {
    return $apiV1<InterviewTrackingData>({
      method: 'POST',
      url: `jc/track/interview/ra`,
      data: params,
    })
  },
  grantOrDeclineAttemptRequest(data: any) {
    return $apiV1({
      method: 'POST',
      url: `jc/track/interview/ra/grant`,
      data: data,
    })
  },
  updateTrimmingInformation(params: TrimmingInformationPayload) {
    return $apiV1({
      method: 'POST',
      url: `/jobcode/upload/videoanswer?bookingId=${params.bookingId}&questionNo=${params.questionNo}&trimDataOnly=true`,
      data: convertToFormData(params),
    })
  },
  uploadProfileVideoAnswer(params: { questionNo: number }) {
    return $apiV1<string>({
      method: 'POST',
      url: `profile/candidate/upload/profilevideo?questionNo=${params.questionNo}&uploadLink=true`,
    })
  },
  updateProfileVideoTrimming(params: TrimmingInformationPayload) {
    return $apiV1<string>({
      method: 'POST',
      data: convertToFormData(params),
      url: `/profile/candidate/upload/profilevideo?questionNo=${params.questionNo}${params.isLastAnswer ? `&isLastAnswer=${params.isLastAnswer}` : ''}`,
    })
  },
})
