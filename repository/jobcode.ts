import type { InterviewTrackingData, InterviewTrackingDataParams, JobcodeOptinParams, JobcodeRequestParams, JobcodeResponse } from "~/ts/types/jobcode.types";

export const jobcodeRepository = ({ $apiV1 } = useNuxtApp()) => ({
  getJobcodeById(params: JobcodeRequestParams) {
    return $apiV1<JobcodeResponse>({
      method: 'GET',
      url: `/jobcode/findbyid?id=${params.id}${params.uniqueId ? `&uniqueid=${params.uniqueId}` : ``}&noauth=true`,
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
      data: params
    })
  },
})
