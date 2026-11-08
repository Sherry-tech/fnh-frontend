import type { GenericObject } from '~/ts/types/general.types'
import type {
  InterviewTrackingData,
  InterviewTrackingDataParams,
  Jobcode,
  JobcodeOptinParams,
  JobcodeRequestParams,
  JobcodeResponse,
  PrecireOptimalResponse,
  TrimmingInformationPayload,
} from '~/ts/types/jobcode.types'

export const jobcodeRepository = ({ $apiV1, $apiV3 } = useNuxtApp()) => ({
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
  uploadVideo(payload: GenericObject) {
    const progEvent = payload.progress
    delete payload.progress
    return $apiV1({
      method: 'POST',
      onUploadProgress: progEvent,
      data: convertToFormData(payload),
      url: 'jobcode/onboarding/uploadvideo',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  removeVideo(payload: GenericObject) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'jobcode/onboarding/removevideo',
    })
  },
  uploadQuestionVideo(payload: GenericObject) {
    const progEvent = payload.progress
    delete payload.progress
    return $apiV1({
      method: 'POST',
      onUploadProgress: progEvent,
      data: convertToFormData(payload),
      url: 'jobcode/upload',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updateJobcode(payload: GenericObject) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: '/jobcode/update',
    })
  },
  performJCEvaluation(payload: GenericObject) {
    return $apiV3({
      method: 'POST',
      data: payload,
      url: 'ai/jobcode/evaluation',
    })
  },
  /**
   * The job's AI-generated optimal percentile (1–100) per communication-analysis construct
   * (imap `src/ai_jobcode/precire_optimal.rs`). Generated on first call and cached server-side
   * until the jobcode's title or criteria change; `force` regenerates.
   */
  getPrecireOptimal(payload: { booking_id: number; force?: boolean }) {
    return $apiV3<PrecireOptimalResponse>({
      method: 'POST',
      data: payload,
      url: 'ai/jobcode/precire-optimal',
    })
  },
  deleteJCQuestion(payload: GenericObject) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'jobcode/deletequestion',
    })
  },
  jobcodePublish(payload: GenericObject) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'jobcode/publish',
    })
  },
  createJobcode(payload: GenericObject) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'jobcode/create',
    })
  },
  removeQuestionVideo(payload: GenericObject) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'jobcode/removevideo',
    })
  },
})
