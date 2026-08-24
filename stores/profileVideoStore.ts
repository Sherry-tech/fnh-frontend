import { AxiosError } from 'axios'
import { jobcodeRepository } from '~/repository/jobcode'
import getBlobDuration from 'get-blob-duration'
import type { CompatibleBrowserList } from '~/ts/types/general.types'
import type {
  InterviewTrackingData,
  InviteInfo,
  Jobcode,
  JobcodeRequestParams,
  JobcodeResponse,
  Question,
  RecordedVideo,
  TrimmingInformationPayload,
} from '~/ts/types/jobcode.types'

export const useProfileVideoStore = defineStore(
  'profileVideoStore',
  () => {
    const router = useRouter()
    const jobcode = jobcodeRepository()
    const { showWarning } = useMetruToast()
    // const { confirm } = useConfirm()
    const [initiating, toggleInitiating] = useToggle()
    // const { t } = useI18n()

    const compatibleBrowserList = ref<CompatibleBrowserList | undefined>()
    const showBrowserCompatPopup = ref<boolean>(false)
    const isBrowserOutdated = ref<boolean>(false)

    const jobcodeResponse = ref<JobcodeResponse>()
    const jobcodeData = ref<Jobcode>()
    const inviteInfo = ref<InviteInfo>()
    const interviewTrackingData = ref<InterviewTrackingData>({
      interviewState: 'In Progress',
      questionTrackRA: [],
      uniqueId: '',
      candidateEmail: '',
      jobCodeId: '',
      bookingId: 0,
      totalQuestions: 0,
      restartAllowed: 0,
      redosAllowed: 0,
      attemptConsumed: 1,
      forceRestartAmt: 0,
      amtOfRequestAttempt: 0,
      amtOfAttempt: 0,
      companyId: '',
    })
    const restartsLeft = ref(0)
    const noRedosLeft = ref(false)
    const isEndlessRestartAndRedos = ref<number | boolean>(false)
    const interviewQuestions = ref<Question[]>([])
    const continueIL = ref(false)

    const videosRecorded = ref<RecordedVideo[]>([])
    const [showRequestAttemptDialog, toggleRequestAttemptDialog] = useToggle()

    // Post-production (merging the trimmed answers into the profile video) runs
    // on the backend after the candidate hits "Finish". Rather than holding them
    // on a loader we record when the expected wait is over, so the profile can
    // show a "processing" state meanwhile. Persisted so it survives the redirect
    // out of the interview flow.
    // NOTE: the duration is hardcoded on purpose — the backend's `mergeStatus`
    // only reports "processing" on staging, never on production, so it can't be
    // used to detect completion.
    const PROFILE_VIDEO_PROCESSING_WINDOW = 150_000 // 2 min 30 sec
    const profileVideoProcessingUntil = ref(0)

    const markProfileVideoProcessing = () => {
      profileVideoProcessingUntil.value = Date.now() + PROFILE_VIDEO_PROCESSING_WINDOW
    }

    const clearProfileVideoProcessing = () => {
      profileVideoProcessingUntil.value = 0
    }

    const getJobcodeById = async (params: JobcodeRequestParams) => {
      try {
        const response = await jobcode.getJobcodeById(params)
        jobcodeResponse.value = response.data
        jobcodeData.value = response.data[0] as Jobcode
        inviteInfo.value = response.data[1] as InviteInfo
        return jobcodeData
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const initiateInterview = async () => {
      toggleInitiating(true)
      const currentRoute = useRoute('video-interview-id')
      const jobcodeId = currentRoute.params.id
      const uniqueId = currentRoute.query.uniqueId as string

      // The browser gate runs before anything else: an unsupported browser can't
      // record the video, so there is no point loading it.
      if (!checkBrowserCompatibility()) return toggleInitiating(false)

      await getJobcodeById({ id: jobcodeId, uniqueId })
      // this.detectDocumentResize()
      await setQuestionInfo()
      videosRecorded.value = []

      await router.replace({
        name: 'profile-video-id-onboarding',
        params: { id: jobcodeId },
        // query: { uniqueId }
      })
      toggleInitiating(false)
    }

    const checkBrowserCompatibility = () => {
      const browser = isBrowserCompatible()
      compatibleBrowserList.value = browser.compatibleBrowserList
      isBrowserOutdated.value = browser.isOutdated
      showBrowserCompatPopup.value = !browser.isCompatible
      return browser.isCompatible
    }
    
    const setQuestionInfo = async () => {
      if (!jobcodeData.value) return
      const questions = jobcodeData.value.questions || []
      interviewQuestions.value = []

      const promises = questions.map(async (question, index) => {
        const { video_path, questionViewTime, question_text } = question
        if (!question_text) return
        // What if video_path doesn't load video files? Place checks for !2xx network status video files.
        let vidDuration = video_path
          ? await getBlobDuration(video_path) // Get video duration, should come from back-end
          : questionViewTime || 30
        vidDuration = Math.round(vidDuration)

        interviewQuestions.value.push({
          ...question,
          arrIndex: index + 1,
          vidDuration,
          numberOfRedo: -1,
          questionAnswerTime: question.questionAnswerTime || 90,
          questionViewTime: question.questionViewTime || 20,
        })
      })

      await Promise.all(promises)
      interviewQuestions.value.sort((a, b) => a.question_no - b.question_no)
      // For Profile video we have to record question is 1324 sequence. due to closeup and non closeup shots.
      interviewQuestions.value = [
        interviewQuestions.value[0],
        interviewQuestions.value[2],
        interviewQuestions.value[1],
        interviewQuestions.value[3],
      ]

    }

    const updateProfileVideoTrimming = async (params: RecordedVideo) => {
      try {
        const payload: TrimmingInformationPayload = {
          bookingId: params.bookingId,
          questionNo: params.questionNo,
          isLastAnswer: params.isLastAnswer,
          isTrimmed: params.isTrimmed,
          trimStartTime: params.trimStartTime,
          trimEndTime: params.trimEndTime,
        }
        const response = await jobcode.updateProfileVideoTrimming(payload)
        return response
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const uploadProfileVideoAnswer = async (params: {questionNo: number}) => {
      try {
        const response = await jobcode.uploadProfileVideoAnswer({questionNo: params.questionNo})
        return response.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    return {
      jobcodeData,
      initiating,
      inviteInfo,
      interviewTrackingData,
      restartsLeft,
      noRedosLeft,
      isEndlessRestartAndRedos,
      interviewQuestions,
      continueIL,
      showRequestAttemptDialog,
      videosRecorded,
      compatibleBrowserList,
      showBrowserCompatPopup,
      isBrowserOutdated,
      profileVideoProcessingUntil,

      markProfileVideoProcessing,
      clearProfileVideoProcessing,
      getJobcodeById,
      initiateInterview,
      setQuestionInfo,
      toggleRequestAttemptDialog,
      updateProfileVideoTrimming,
      uploadProfileVideoAnswer,
    }
  },
  { persist: true },
)
