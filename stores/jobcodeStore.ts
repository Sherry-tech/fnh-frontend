import { AxiosError, isAxiosError } from 'axios'
import { jobcodeRepository } from '~/repository/jobcode'
import getBlobDuration from 'get-blob-duration'
import type { ConfirmOptions, ConfirmResponse, CompatibleBrowserList, GenericObject } from '~/ts/types/general.types'
import type {
  InterviewQuestion,
  InterviewTrackingData,
  InterviewTrackingDataParams,
  InviteInfo,
  Jobcode,
  JobcodeOptinParams,
  JobcodeRequestParams,
  JobcodeResponse,
  Question,
  QuestionTrackRA,
  RecordedVideo,
  TrimmingInformationPayload,
} from '~/ts/types/jobcode.types'

export const useJobcodeStore = defineStore(
  'jobcodeStore',
  () => {
    const router = useRouter()
    const jobcode = jobcodeRepository()
    const { showWarning } = useMetruToast()
    const { confirm } = useConfirm()
    const [initiating, toggleInitiating] = useToggle()
    const { isRecruiter } = storeToRefs(useAuthStore())
    const { t } = useI18n()
    const jobcodeGeneralInfo = reactive({
      jobcodeTitle: '',
      description: '',
      onboardingTitle: '',
    })
    const compatibleBrowserList = ref<CompatibleBrowserList | undefined>()
    const showBrowserCompatPopup = ref<boolean>(false)
    const isBrowserOutdated = ref<boolean>(false)
    const onboardingVideo = ref<string>('')
    const jobcodeResponse = ref<JobcodeResponse>()
    const jobCodeQuestions = ref<InterviewQuestion[]>([])
    const jobcodeData = ref<Jobcode>()
    const isJCPro = ref<boolean>(false)
    const mergeType = ref<string | null>(null)

    /**
     * `merge-video` stitches each question's recorded video in front of the candidate's answer, so a
     * question with no `video_path` leaves the backend merge with a missing ffmpeg input and the
     * candidate's entire interview silently fails to build. Kept in the store rather than inline in
     * a component so every write path — editor Save, Preview and Publish — tests the same
     * condition instead of re-implementing it and drifting apart.
     */
    const isMissingQuestionVideos = computed(
      () => mergeType.value === 'merge-video' && jobCodeQuestions.value.some(question => !question.video_path),
    )
    const transcriptionLanguage = ref<string | null>(null)
    const aiAnalysisFieldOfActivity = ref<string | null>(null)
    // The job's AI-generated optimal percentile per analysis construct, per booking id. Keyed so a
    // late answer for one job can never overwrite or stand in for another job's values.
    const precireOptimal = ref<Record<string, Record<string, number>>>({})
    const jobcodeSettings = reactive<{
      attempts: null | number
      additionalRequest: null | number
      continueInterview: boolean
      upload: boolean
      requestAttemptManual: boolean
      departments: string[]
    }>({
      attempts: null,
      additionalRequest: null,
      continueInterview: true,
      upload: true,
      requestAttemptManual: false,
      departments: [],
    })
    const jobcodeDataByBookingId = ref<Jobcode[] | []>([])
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

    const getJobcodeById = async (params: JobcodeRequestParams) => {
      try {
        const response = await jobcode.getJobcodeById(params)
        jobcodeResponse.value = response.data
        jobcodeData.value = response.data[0] as Jobcode
        // The 2nd element wraps the invite under an `inviteInfo` key; unwrap it so
        // `inviteInfo.value.candidateList` (incl. the cancellation flags) is populated.
        inviteInfo.value = (response.data[1] as { inviteInfo?: InviteInfo } | undefined)?.inviteInfo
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
      // record the interview, so there is no point loading it.
      if (!checkBrowserCompatibility()) return toggleInitiating(false)

      await getJobcodeById({ id: jobcodeId, uniqueId })
      // this.detectDocumentResize()
      // Each guard redirects the candidate away on failure; bail out before the
      // onboarding redirect below would otherwise override that navigation.
      if (await checkRecruiter()) return toggleInitiating(false)
      if (await checkDisabledInterview()) return toggleInitiating(false)
      if (await checkExpiredInterview()) return toggleInitiating(false)
      setNumberOfRestarts()

      await router.replace({
        name: 'video-interview-id-onboarding',
        params: { id: jobcodeId },
        query: { uniqueId },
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

    const checkRecruiter = async () => {
      if (isRecruiter.value) {
        const response = await confirm({
          type: 'info',
          title: 'Not allowed',
          message: 'As a recruiter, you cannot do the interview.',
          acceptOnly: true,
        })
        if (response.accepted) router.push('/')
        return true
      }
      return false
    }

    const checkDisabledInterview = async () => {
      const candidate = inviteInfo.value?.candidateList
      if (candidate?.recruiterCancelled || candidate?.candidateCancelled) {
        const response = await confirm({
          type: 'info',
          title: 'Interview Disabled',
          message: `This job interview was cancelled by ${candidate.recruiterCancelled ? t('recruiter') : t('candidate')}`,
          acceptOnly: true,
        })
        if (response.accepted) router.push('/')
        return true
      }
      return false
    }

    const getJobCodeByBookingId = async (bookingId: string) => {
      try {
        const response = await jobcode.getJobcodeByBookngId(bookingId)
        jobcodeDataByBookingId.value = response.data[0] ? response.data : []
        const JC = response.data[0]
        if (JC) {
          isJCPro.value = JC.Booking[0].isPrecire
          aiAnalysisFieldOfActivity.value = JC.aiFieldOfActivity || ''
          mergeType.value = JC.mergingOption || 'merge-text'
          transcriptionLanguage.value = JC.selectedLanguage || 'de-DE'
          onboardingVideo.value = JC.onBoardingVideoLink
          jobcodeGeneralInfo.jobcodeTitle = JC.jobcode_title
          jobcodeGeneralInfo.description = JC.onBoardingDescription
          jobcodeGeneralInfo.onboardingTitle = JC.onBoardingTitle
          jobcodeSettings.additionalRequest = JC.requestAttemptQty
          jobcodeSettings.attempts = JC.allowAttempts
          jobcodeSettings.continueInterview = JC.continueIL
          jobcodeSettings.upload = JC.uploadIL
          jobcodeSettings.requestAttemptManual = JC.requestAttemptManual
          jobcodeSettings.departments = JC.jobCodeDepartment
          const questions = await Promise.all(
            JC.questions
              .sort((a: any, b: any) => a.question_no - b.question_no)
              .map(async (ques: any) => {
                if (ques.video_path && !ques.questionViewTime) {
                  const res = await fetch(ques.video_path)
                  const blob = await res.blob()
                  ques.questionViewTime = Math.ceil(await getBlobDuration(blob))
                }
                return ques
              }),
          )
          console.log('questions in ST: ', questions)
          jobCodeQuestions.value = questions
        } else {
          isJCPro.value = false
          mergeType.value = 'merge-text'
          transcriptionLanguage.value = 'de-DE'
          aiAnalysisFieldOfActivity.value = ''
        }

        return response.data
      } catch (error: unknown) {
        console.error('Failed to fetch jobcode by bookingId:', error)
        throw error
      }
    }

    const createJC = async (payload: GenericObject) => {
      try {
        const res = await jobcode.createJobcode(payload)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateJC = async (payload: GenericObject) => {
      try {
        const res = await jobcode.updateJobcode(payload)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const jobcodePublish = async (payload: GenericObject) => {
      try {
        const res = await jobcode.jobcodePublish(payload)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }
    const uploadVideo = async (payload: GenericObject) => {
      try {
        const res = await jobcode.uploadVideo(payload)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const removeVideo = async (payload: GenericObject) => {
      try {
        await jobcode.removeVideo(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const uploadQuestionVideo = async (payload: GenericObject) => {
      try {
        const res = await jobcode.uploadQuestionVideo(payload)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteJCQuestion = async (payload: GenericObject) => {
      try {
        const res = await jobcode.deleteJCQuestion(payload)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    /**
     * Persists the AI wizard result (title + generated questions) as a jobcode. The wizard calls
     * this as soon as the questions are generated and again when they are accepted, so a recruiter
     * who abandons the wizard — or the jobcode editor it hands off to, which only writes on
     * Preview/Save — is not pushed back through the whole "configure with AI" flow next time.
     * Payload mirrors `upsertJC` in `components/RecruiterJobCode.vue`.
     */
    const saveAIGeneratedJobcode = async (params: {
      bookingId: string
      companyId: string
      jobcodeTitle: string
      questions: { question: string }[]
    }) => {
      const { recruiterInfo } = useRecruiterStore()
      const existing = await getJobCodeByBookingId(params.bookingId)
      const JC = existing?.[0]
      const isUpdate = Boolean(JC?._id?.$oid)

      // `getJobCodeByBookingId` only refreshes the onboarding text and interview settings when a
      // jobcode already exists for the booking, so a brand new one has to fall back to the blank
      // defaults instead of whatever a previously edited jobcode left in the persisted store.
      const settings = isUpdate
        ? jobcodeSettings
        : {
            attempts: null,
            additionalRequest: null,
            continueInterview: true,
            upload: true,
            requestAttemptManual: false,
            departments: [],
          }

      const payload: GenericObject = {
        jobcode_title: params.jobcodeTitle,
        questions: params.questions
          .filter(q => q.question?.trim())
          .map((q, index) => ({
            question_no: index + 1,
            question_text: q.question.trim(),
            questionViewTime: 30,
            questionAnswerTime: 90,
            numberOfRedo: 2,
            video_path: '',
            bookingId: params.bookingId,
            delete: false,
          })),
        aiFieldOfActivity: aiAnalysisFieldOfActivity.value || '',
        selectedLanguage: transcriptionLanguage.value || 'de-DE',
        mergingOption: mergeType.value || 'merge-text',
        onBoardingTitle: isUpdate ? jobcodeGeneralInfo.onboardingTitle : '',
        onBoardingDescription: isUpdate ? jobcodeGeneralInfo.description : '',
        companyId: params.companyId,
        bookingId: params.bookingId,
        jobCodeDepartment: settings.departments,
        createdBy: recruiterInfo?.email,
        allowAttempts: settings.attempts,
        precirePriority: ['positive', 'reliable', 'supportive'],
        completeIL: true,
        continueIL: settings.continueInterview,
        uploadIL: settings.upload,
        requestAttemptManual: settings.requestAttemptManual,
        requestAttemptQty: settings.additionalRequest,
        webexRooms: [{}],
      }

      if (isUpdate) {
        // `jobcode/update` never drops questions — the editor removes them through a dedicated
        // endpoint (see `components/RecruiterJCQuestion.vue:118`) — so an earlier save that stored
        // more questions than this one has to be trimmed explicitly, highest number first.
        const surplus = (JC!.questions ?? [])
          .filter(q => q._id?.$oid && q.question_no > payload.questions.length)
          .sort((a, b) => b.question_no - a.question_no)

        for (const question of surplus) {
          await deleteJCQuestion({
            companyId: params.companyId,
            bookingId: params.bookingId,
            quesId: question._id!.$oid,
            quesNo: question.question_no,
          })
        }

        payload.id = JC!._id.$oid
        await updateJC(payload)
      } else {
        await createJC(payload)
      }

      return getJobCodeByBookingId(params.bookingId)
    }

    /**
     * Writes whatever the jobcode editor currently holds in store state. Create vs update is
     * decided by whether a jobcode already exists for the booking, so one call serves the editor's
     * Preview, its Save, and the inline save on the questions panel.
     *
     * Always re-reads afterwards: a freshly created jobcode's questions only get their `_id.$oid`
     * from the server, and `RecruiterJCQuestion.handleDelete` needs that id to actually delete a
     * question instead of silently leaving it behind.
     */
    const upsertJobcode = async (params: { bookingId: string; companyId: string }) => {
      const { recruiterInfo } = useRecruiterStore()
      const JC = jobcodeDataByBookingId.value[0]

      const payload: GenericObject = {
        jobcode_title: jobcodeGeneralInfo.jobcodeTitle,
        questions: jobCodeQuestions.value,
        aiFieldOfActivity: aiAnalysisFieldOfActivity.value,
        selectedLanguage: transcriptionLanguage.value,
        mergingOption: mergeType.value,
        onBoardingTitle: jobcodeGeneralInfo.onboardingTitle,
        onBoardingDescription: jobcodeGeneralInfo.description,
        companyId: params.companyId,
        bookingId: params.bookingId,
        jobCodeDepartment: jobcodeSettings.departments,
        createdBy: recruiterInfo?.email,
        allowAttempts: jobcodeSettings.attempts,
        precirePriority: ['positive', 'reliable', 'supportive'],
        completeIL: true,
        continueIL: jobcodeSettings.continueInterview,
        uploadIL: jobcodeSettings.upload,
        requestAttemptManual: jobcodeSettings.requestAttemptManual,
        requestAttemptQty: jobcodeSettings.additionalRequest,
        webexRooms: [{}],
      }

      if (JC?._id?.$oid) {
        payload.id = JC._id.$oid
        await updateJC(payload)
      } else {
        await createJC(payload)
      }

      const saved = await getJobCodeByBookingId(params.bookingId)
      // Pre-generate the analysis optimal values in the background so candidate management does
      // not wait for them. Served from the server cache when the title and criteria are unchanged.
      if (isJCPro.value) void fetchPrecireOptimal(params.bookingId)
      return saved
    }

    /**
     * Loads (and on first use generates) the job's optimal values for the analysis chart. Never
     * throws and never toasts: the chart simply shows plain High/Medium/Low without them, and a 422
     * (no title or criteria to derive them from) is an expected answer.
     */
    const fetchPrecireOptimal = async (bookingId: string) => {
      try {
        const { data } = await jobcode.getPrecireOptimal({ booking_id: Number(bookingId) })
        precireOptimal.value = { ...precireOptimal.value, [bookingId]: data.optimal }
      } catch (e) {
        // Whatever was held for this job no longer matches it (criteria cleared, regeneration
        // failed, …): drop it so the chart falls back to plain High/Medium/Low.
        const { [bookingId]: _dropped, ...rest } = precireOptimal.value
        precireOptimal.value = rest
        console.warn('Analysis optimal values unavailable:', isAxiosError(e) ? e.response?.data : e)
      }
    }

    /**
     * Downloads a video that already sits on one booking and hands it back as a `File`, ready to be
     * posted to the jobcode upload endpoints.
     *
     * A clone re-uploads every clip as its own S3 object instead of reusing the source's
     * `video_path`: two bookings pointing at one object would make `jobcode/removevideo` on either
     * of them delete the other's video as well.
     */
    const fetchVideoAsFile = async (url: string, fallbackName: string) => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Failed to download ${url}: ${response.status}`)
      const blob = await response.blob()
      const nameFromUrl = decodeURIComponent(new URL(url, window.location.origin).pathname.split('/').pop() || '')
      const name = /\.[a-z0-9]{2,5}$/i.test(nameFromUrl) ? nameFromUrl : fallbackName
      return new File([blob], name, { type: blob.type || 'video/mp4' })
    }

    /**
     * Waits until a freshly uploaded clip can actually be played back.
     *
     * `jobcode/upload` and `jobcode/onboarding/uploadvideo` answer with the CloudFront URL the clip
     * *will* have, then hand the real work — an ffmpeg transcode followed by `aws s3 sync` — to a
     * background queue (`JobCodeController.uploadVideo`, jobcodeservices/…/JobCodeController.swift:379-425).
     * Until that finishes the object is not in the bucket and the URL 404s. The editor's own
     * uploader hides this by previewing the local file it just sent
     * (`components/RecruiterJCVideoUpload.vue:157`); a clone has no local file to fall back on, so
     * whoever opens it before the queue drains finds dead players.
     *
     * Probed with a detached <video> rather than `fetch`: it is the very request the editor's
     * player will make, it needs no CORS grant, and — unlike `fetch`, where a blocked request and a
     * missing object are the same opaque `TypeError` — it tells "not there yet" apart from
     * "playable".
     */
    const probeVideoUrl = (url: string) =>
      new Promise<boolean>(resolve => {
        const video = document.createElement('video')
        video.preload = 'metadata'
        video.muted = true
        const settle = (available: boolean) => {
          video.onloadedmetadata = null
          video.onerror = null
          video.removeAttribute('src')
          video.load()
          resolve(available)
        }
        video.onloadedmetadata = () => settle(true)
        video.onerror = () => settle(false)
        video.src = url
      })

    // Capped on purpose: a transcode that dies on the server would otherwise keep the clone dialog
    // spinning forever. Returns whether the clip made it before the deadline.
    const waitForVideoUrl = async (url: string, timeoutMs = 120_000, intervalMs = 3_000) => {
      const deadline = Date.now() + timeoutMs
      for (;;) {
        if (await probeVideoUrl(url)) return true
        if (Date.now() >= deadline) return false
        await new Promise(resolve => setTimeout(resolve, intervalMs))
      }
    }

    /**
     * Copies an existing jobcode onto a second, unused booking.
     *
     * A jobcode is 1:1 with a booking — `jobcode/create` rejects a bookingId that already carries
     * one — so a clone can never happen in place; the caller has to supply a target booking that
     * has no jobcode yet.
     *
     * Reads the source through the repository rather than `getJobCodeByBookingId` on purpose: that
     * action doubles as the editor's loader and would overwrite `jobcodeGeneralInfo` /
     * `jobcodeSettings` / `jobCodeQuestions` (all persisted) with the source jobcode, corrupting
     * whatever the recruiter last had open. It also downloads every question video just to measure
     * its duration, which the clone gets from the source record instead.
     *
     * The question videos and the onboarding video travel with the clone, but they cannot ride
     * along in the create payload: `jobcode/create` leaves `video_path` out of its `$set`. They are
     * downloaded and re-uploaded through the editor's own upload endpoints once the clone exists,
     * which writes a separate object per booking (see `fetchVideoAsFile`).
     */
    const cloneJobcode = async (params: {
      sourceBookingId: number | string
      targetBookingId: number | string
      companyId: string
      jobcodeTitle?: string
      onStatus?: (status: { phase: 'creating' | 'videos' | 'processing'; done: number; total: number }) => void
    }) => {
      const { recruiterInfo } = useRecruiterStore()
      const response = await jobcode.getJobcodeByBookngId(String(params.sourceBookingId))
      const source = response.data?.[0]

      if (!source) {
        const message = t('jobManagement.clone.sourceNotFound')
        showWarning({ message })
        throw new Error(message)
      }

      const sourceQuestions = (source.questions ?? [])
        .filter(question => !question.delete && (question.question_text ?? '').trim())
        .sort((a, b) => a.question_no - b.question_no)

      const questions = sourceQuestions.map((question, index) => ({
        question_no: index + 1,
        question_text: question.question_text.trim(),
        questionViewTime: question.questionViewTime ?? 30,
        questionAnswerTime: question.questionAnswerTime ?? 90,
        numberOfRedo: question.numberOfRedo ?? 2,
        video_path: '',
        bookingId: params.targetBookingId,
        delete: false,
      }))

      // Deleted and blank questions are dropped above, so the clone renumbers from 1. Pair each
      // source clip with that *new* number: `jobcode/upload` addresses a question by `quesNo` on
      // the target booking, not by the number it carried on the source.
      const questionVideos = sourceQuestions
        .map((question, index) => ({
          quesNo: index + 1,
          questionViewTime: questions[index].questionViewTime,
          url: question.video_path,
        }))
        .filter(entry => !!entry.url)

      const payload: GenericObject = {
        jobcode_title: params.jobcodeTitle?.trim() || source.jobcode_title,
        questions,
        aiFieldOfActivity: source.aiFieldOfActivity || '',
        selectedLanguage: source.selectedLanguage || 'de-DE',
        mergingOption: source.mergingOption || 'merge-text',
        onBoardingTitle: source.onBoardingTitle || '',
        onBoardingDescription: source.onBoardingDescription || '',
        companyId: params.companyId,
        bookingId: params.targetBookingId,
        jobCodeDepartment: source.jobCodeDepartment ?? [],
        createdBy: recruiterInfo?.email,
        precirePriority: source.precirePriority?.length
          ? source.precirePriority
          : ['positive', 'reliable', 'supportive'],
        completeIL: source.completeIL ?? true,
        continueIL: source.continueIL ?? true,
        uploadIL: source.uploadIL ?? true,
        allowAttempts: source.allowAttempts,
        requestAttemptManual: source.requestAttemptManual ?? false,
        requestAttemptQty: source.requestAttemptQty ?? 0,
        webexRooms: [{}],
      }

      params.onStatus?.({ phase: 'creating', done: 0, total: questionVideos.length })
      await createJC(payload)

      // Copied one at a time rather than in parallel: a question video is allowed to be 100 MB, and
      // a whole interview's worth of concurrent uploads is what times out first. A single clip that
      // fails is logged and skipped instead of aborting the clone — the jobcode itself is already
      // created at this point and the recruiter can upload that one video by hand — but the count
      // decides the merge mode below.
      let copiedQuestionVideos = 0
      // The URLs the uploads hand back, kept so the transcode behind them can be waited out once
      // every clip is on its way (see `waitForVideoUrl`).
      const copiedVideoUrls: string[] = []
      for (const [index, questionVideo] of questionVideos.entries()) {
        params.onStatus?.({ phase: 'videos', done: index, total: questionVideos.length })
        try {
          const videoFile = await fetchVideoAsFile(questionVideo.url, `question-${questionVideo.quesNo}.mp4`)
          const uploaded = await jobcode.uploadQuestionVideo({
            companyId: String(params.companyId),
            bookingId: String(params.targetBookingId),
            quesNo: questionVideo.quesNo,
            questionViewTime: questionVideo.questionViewTime,
            videoFile,
          })
          if (uploaded?.data?.video_path) copiedVideoUrls.push(uploaded.data.video_path)
          copiedQuestionVideos += 1
        } catch (e) {
          console.error(`Failed to copy the video of question ${questionVideo.quesNo} to the clone:`, e)
        }
      }

      if (source.onBoardingVideoLink) {
        try {
          const videoFile = await fetchVideoAsFile(source.onBoardingVideoLink, 'onboarding.mp4')
          const uploaded = await jobcode.uploadVideo({
            companyId: String(params.companyId),
            bookingId: String(params.targetBookingId),
            videoFile,
          })
          if (uploaded?.data?.onBoardingVideoLink) copiedVideoUrls.push(uploaded.data.onBoardingVideoLink)
        } catch (e) {
          console.error('Failed to copy the onboarding video to the clone:', e)
        }
      }

      // 'merge-video' stitches every question's clip in front of the candidate's answer, so a
      // single question left without a `video_path` leaves the backend merge with a missing ffmpeg
      // input and the candidate's whole interview silently fails to build. Only fall back to
      // 'merge-text' — which regenerates its own question cards — when the copy above did not
      // manage to give every question its video back.
      const mergeTypeDowngraded = payload.mergingOption === 'merge-video' && copiedQuestionVideos < questions.length

      if (mergeTypeDowngraded) {
        // Re-read before updating: the uploads just wrote `video_path`s that the local `questions`
        // array knows nothing about, and `jobcode/update` writes back the questions it is handed —
        // sending the local copy would wipe the clips that *did* make it across.
        const created = (await jobcode.getJobcodeByBookngId(String(params.targetBookingId))).data?.[0]
        if (created?._id?.$oid) {
          await updateJC({
            ...payload,
            id: created._id.$oid,
            questions: created.questions,
            mergingOption: 'merge-text',
          })
        }
      }

      // Every upload answered long before its clip finished transcoding, so the ones sent last are
      // exactly the ones that would still be dead the moment the clone's editor opens. Hold the
      // dialog until they play — that wait is the only thing between the recruiter and a jobcode
      // full of blank players.
      let pendingVideos = 0
      if (copiedVideoUrls.length) {
        params.onStatus?.({ phase: 'processing', done: 0, total: copiedVideoUrls.length })
        let ready = 0
        const availability = await Promise.all(
          copiedVideoUrls.map(async url => {
            const available = await waitForVideoUrl(url)
            ready += 1
            params.onStatus?.({ phase: 'processing', done: ready, total: copiedVideoUrls.length })
            return available
          }),
        )
        pendingVideos = availability.filter(available => !available).length
      }

      return { bookingId: params.targetBookingId, questionCount: questions.length, mergeTypeDowngraded, pendingVideos }
    }

    const removeQuestionVideo = async (payload: GenericObject) => {
      try {
        await jobcode.removeQuestionVideo(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const JCEval = async (payload: GenericObject) => {
      try {
        await jobcode.performJCEvaluation(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const checkExpiredInterview = async () => {
      if (jobcodeData.value?.expired) {
        const response = await confirm({
          type: 'info',
          title: 'Interview Expired',
          message: 'The video interview isn’t available anymore.',
          acceptOnly: true,
        })
        if (response.accepted) router.push('/')
        return true
      }
      return false
    }

    const saveOptin = async (params: JobcodeOptinParams) => {
      try {
        const response = await jobcode.saveOptin(params)
        interviewTrackingData.value = {
          ...interviewTrackingData.value,
          ...response.data,
          companyId: jobcodeData.value?.companyId.$oid,
        }
        continueIL.value = false
        await setQuestionInfo()
        await setRedosInfo()
        setNumberOfRestarts()
        await checkForRestartsOrContinue()
        router.replace({ name: 'video-interview-id-questions' })
        return interviewTrackingData
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const requestAttempt = async (params: InterviewTrackingDataParams) => {
      try {
        const response = await jobcode.requestAttempt(params)
        interviewTrackingData.value = { ...interviewTrackingData.value, ...response.data }
        toggleRequestAttemptDialog(true)
        await showRequestSuccess()
        return interviewTrackingData
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          // showWarning({ message: error?.response?.data })
          showWarning({ message: 'Your Attempt request is pending' })
          throw error
        }
      }
    }

    const saveInterviewTrackData = async (params: {
      opt?: 'restart' | 'redos'
      questions?: Partial<QuestionTrackRA>[]
      callback?: () => void
      interviewState?: 'F' | 'D' | 'T'
    }) => {
      console.log(params)
      // interviewState F = In progress, D = Recording finished, T = trimming finished
      const data = { ...interviewTrackingData.value, interviewState: params.interviewState }
      // data.webm = document.createElement('video').canPlayType('video/webm') === 'maybe'
      if (params.opt === 'restart') {
        data.questionTrackRA = []
        data.attemptConsumed = 1
        data.pendingRA = false
      } else if (params.opt === 'redos') {
        data.attemptConsumed = 0
        if (params.questions) data.questionTrackRA = params.questions as QuestionTrackRA[]
      }
      try {
        const res = await jobcode.requestAttempt(data)
        interviewTrackingData.value = { ...data, ...res.data }
        if (params.opt === 'restart') {
          await setQuestionInfo()
          await setRedosInfo()
        }
        if (params.callback) params.callback()
      } catch (e) {
        // A failed track save means upload links / redo state may be stale — tell the user
        // instead of failing silently and letting a later upload fail mysteriously.
        console.error(e)
        showWarning({ message: 'Could not save your interview progress. Please check your internet connection.' })
      }
    }

    const showRequestSuccess = async () => {
      if (!jobcodeData.value || !interviewTrackingData.value) return
      const hasEndlessRequestAttempts = jobcodeData.value.requestAttemptQty === -1
      const hasRequestedAttempts =
        interviewTrackingData.value.amtOfAttempt +
          interviewTrackingData.value.amtOfRequestAttempt -
          interviewTrackingData.value.attemptConsumed >
        0
      const isManualMode =
        jobcodeData.value.requestAttemptQty === 0 ||
        interviewTrackingData.value.amtOfRequestAttempt >= jobcodeData.value.requestAttemptQty
      console.log('hasEndlessRequestAttempts = ', hasEndlessRequestAttempts)
      console.log('hasRequestedAttempts = ', hasRequestedAttempts)
      console.log('isManualMode = ', isManualMode)

      const isGranted = hasEndlessRequestAttempts || hasRequestedAttempts || !isManualMode

      await confirm({
        acceptOnly: true,
        type: 'info',
        title: 'Attempt request successful',
        message: isGranted
          ? 'Your request has been granted. Please click the Restart button.'
          : 'Your request is submitted. You will receive the response via email.',
        acceptBtnLabel: isGranted ? 'Restart interview' : 'OK',
      })
      if (isGranted) {
        router.replace({ name: 'video-interview-id-questions' })
      } else {
        router.replace('/signup/login')
      }
    }

    const setNumberOfRestarts = () => {
      if (interviewTrackingData.value && jobcodeData.value) {
        const hasEndlessAttempts = jobcodeData.value?.allowAttempts === -1
        const totalAllowed =
          jobcodeData.value.allowAttempts +
          interviewTrackingData.value.forceRestartAmt +
          interviewTrackingData.value.amtOfRequestAttempt
        if (hasEndlessAttempts) restartsLeft.value = -1 // Endless Restarts
        if (jobcodeData.value.allowAttempts > 0)
          restartsLeft.value = totalAllowed - interviewTrackingData.value.attemptConsumed
        if (!hasEndlessAttempts && interviewTrackingData.value.attemptConsumed > totalAllowed) restartsLeft.value = 0
      }
      // console.log(`Restarts left: ${restartsLeft.value}`)
    }
    const setQuestionInfo = async () => {
      if (!jobcodeData.value) return
      const questions = jobcodeData.value.questions || []
      interviewQuestions.value = []

      const promises = questions.map(async (question, index) => {
        const { video_path, questionViewTime, question_text } = question
        if (!question_text) return
        // What if video_path doesn't load video files? Place checks for !2xx network status video files.
        // let vidDuration = video_path
        //   ? await getBlobDuration(video_path) // Get video duration, should come from back-end
        //   : questionViewTime || 30
        let vidDuration = questionViewTime || 30 // setting view time from the BE since saving from the FE
        vidDuration = Math.round(vidDuration)

        //Connect to Jupiter about this because questionTrackRA and jobcode.question don't have the same question numbers.
        // Hence forced to used index from the loop to match
        const questionTrack = interviewTrackingData.value.questionTrackRA[index]
        const numberOfRedo =
          questionTrack.amtOfTries === -1 ? -1 : questionTrack.amtOfTries - questionTrack.triesConsumed

        interviewQuestions.value.push({
          ...question,
          arrIndex: index + 1,
          vidDuration,
          numberOfRedo,
          questionAnswerTime: question.questionAnswerTime || 90,
          questionViewTime: question.questionViewTime || 20,
        })
      })

      await Promise.all(promises)
      interviewQuestions.value.sort((a, b) => a.question_no - b.question_no)

      // interviewQuestions.value = interviewQuestions.value.filter(item => item.numberOfRedo !== 0) // filter out question with all redos consumed
    }
    const setRedosInfo = () => {
      noRedosLeft.value = interviewQuestions.value.some(item => item.numberOfRedo === 0)
      isEndlessRestartAndRedos.value =
        interviewQuestions.value.length && interviewQuestions.value[0].numberOfRedo === -1 && restartsLeft.value === -1
    }

    const checkForRestartsOrContinue = () => {
      if (!interviewTrackingData.value || !jobcodeData.value) return
      return new Promise((resolve: (value?: unknown) => void, reject: (value?: unknown) => void) => {
        const triesLeft = interviewTrackingData.value.questionTrackRA
          .filter(q => !q.uploaded)
          .every(q => q.amtOfTries === -1 || q.amtOfTries - q.triesConsumed > 0)
        const allAnswersUploaded = interviewTrackingData.value.questionTrackRA.every(q => q.uploaded)
        if (interviewTrackingData.value.attemptConsumed > 0) {
          // addSkipButton({ jobcodeId, uniqueId: uniqueId })

          if (interviewTrackingData.value.forceRestartBool) {
            // if jobcode gets updated by the recruiter then ask the candidate to restart the interview.
            showForceRestartDialog(resolve, reject)
            return
          }

          if (interviewTrackingData.value.pendingRA && jobcodeData.value?.requestAttemptQty !== -1 && !triesLeft) {
            // if a manual request attempt is pending then show the pending dialog.
            showRequestPendingDialog()
            reject()
            return
          }

          // if an attempt was consumed before then show skip button on onboarding screen.
          // And continue with the dialogs depending on the cases.
          const isRaGranted = interviewTrackingData.value.amtOfRequestAttempt > 0
          const raNotUsedYet =
            interviewTrackingData.value.attemptConsumed <
            interviewTrackingData.value.amtOfRequestAttempt +
              interviewTrackingData.value.amtOfAttempt +
              interviewTrackingData.value.forceRestartAmt
          if (jobcodeData.value?.continueIL && triesLeft) {
            /** if continue is enabled And non uploaded questions have tries left
             * then show the continue opton (Restart button is included when
             * restartsLeft > 0 or endless, including grants from auto RA).
             */
            showContinueDialog(resolve, reject)
          } else if (isRaGranted && raNotUsedYet) {
            // RA was granted but continue isn't viable — show restart-only dialog
            showRequestAttemptGrantedDialog(resolve, reject)
          } else {
            const wasRequestDeclined = (interviewTrackingData.value.declineCount ?? 0) > 0
            if (allAnswersUploaded) showContinueDialog(resolve, reject)
            // if no request attempts are allowed, show consumed-all dialog instead of request form.
            else if (restartsLeft.value === 0 && jobcodeData.value?.requestAttemptQty === -2) showNoAttemptsDialog()
            // if a previous request was declined by the recruiter, the candidate cannot ask again.
            else if (restartsLeft.value === 0 && wasRequestDeclined) {
              showRequestDeclinedDialog()
              reject()
            }
            // if 0 restarts, continue is disabled ask for request attempt.
            else if (restartsLeft.value === 0) showRequestRetryDialog()
            // if restarts more then 0 or endless and continue disabled then show restart dialog.
            else if (restartsLeft.value > 0 || restartsLeft.value === -1) showRestartDialog(resolve, reject)
            else {
              reject()
            }
          }
        } else resolve()
      })
    }

    const updateTrimmingInformation = async (params: RecordedVideo) => {
      try {
        const payload: TrimmingInformationPayload = {
          bookingId: params.bookingId,
          questionNo: params.questionNo,
          isLastAnswer: params.isLastAnswer,
          isTrimmed: params.isTrimmed,
          trimStartTime: params.trimStartTime,
          trimEndTime: params.trimEndTime,
        }
        const response = await jobcode.updateTrimmingInformation(payload)
        return response
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const showRequestRetryDialog = async () => {
      // Defense-in-depth: a previously declined request blocks the retry option,
      // so callers that bypass checkForRestartsOrContinue still cannot reach the form.
      if ((interviewTrackingData.value?.declineCount ?? 0) > 0) {
        await showRequestDeclinedDialog()
        return
      }
      const response = await confirm({
        type: 'info',
        title: 'Request Retry',
        message: `You don’t have any restarts left, therefore you need to ask for another interview try.`,
        acceptBtnLabel: 'Request Retry',
        rejectBtnLabel: 'Cancel',
      })
      if (response.accepted) {
        toggleRequestAttemptDialog(true)
      } else return
    }
    const showContinueDialog = async (resolve: (value?: unknown) => void, reject: (value?: unknown) => void) => {
      type ButtonResponses = 'continue' | 'restart' | 'cancel'

      const buttons: ConfirmOptions['buttons'] = [
        { label: 'Cancel', responseType: 'cancel', severity: 'primary' },
        { label: 'Continue', responseType: 'continue', severity: 'secondary' },
      ]
      console.log(restartsLeft.value)
      if (restartsLeft.value === -1) {
        buttons.splice(1, 0, {
          label: 'Restart',
          responseType: 'restart',
          severity: 'primary',
        })
      } else if (restartsLeft.value > 0) {
        buttons.splice(1, 0, {
          label: `${restartsLeft.value} Restart${restartsLeft.value > 1 ? 's' : ''} left`,
          responseType: 'restart',
          severity: 'primary',
        })
      }

      const response: ConfirmResponse<ButtonResponses> = (await confirm({
        type: 'info',
        title: ' ',
        message: `You already started the video interview.`,
        buttons,
      })) as ConfirmResponse<ButtonResponses>
      if (response.continue) {
        continueIL.value = true
        resolve(true)
      } else if (response.restart) {
        resolve(true)
      } else reject()
    }
    const showRestartDialog = async (resolve: (value?: unknown) => void, reject: (value?: unknown) => void) => {
      const response = await confirm({
        type: 'info',
        title: 'Restart interview',
        message: `You already started the video interview.`,
        acceptBtnLabel:
          restartsLeft.value === -1
            ? 'Restart'
            : `${restartsLeft.value} Restart${restartsLeft.value > 1 ? 's' : ''} left`,
        rejectBtnLabel: 'Cancel',
      })
      if (response.accepted) {
        resolve(true)
      } else reject()
    }
    const showForceRestartDialog = async (resolve: (value?: unknown) => void, reject: (value?: unknown) => void) => {
      const response = await confirm({
        type: 'info',
        title: 'Restart interview',
        message: `This jobcode was updated by the recruiter, Please restart the interview`,
        acceptBtnLabel: 'Restart',
        rejectBtnLabel: 'Cancel',
      })
      if (response.accepted) {
        resolve(true)
      } else reject()
    }
    const showRequestPendingDialog = async () => {
      showWarning({
        title: 'Pending',
        message: `Your Attempt request is pending`,
      })
    }
    const showRequestDeclinedDialog = async () => {
      await confirm({
        acceptOnly: true,
        type: 'info',
        title: ' ',
        messageHtml: `Your request for additional attempts was declined by the recruiter, please try our <a href="/jobs" class="text-secondary-500 hover:underline">Job-Portal</a> to find other opportunities`,
        acceptBtnLabel: 'OK',
      })
      router.replace('/jobs')
    }
    const showNoAttemptsDialog = async () => {
      await confirm({
        acceptOnly: true,
        type: 'info',
        title: ' ',
        messageHtml: `You have consumed all the attempts for this opening, please try our <a href="/jobs" class="text-secondary-500 hover:underline">Job-Portal</a> to find other opportunities`,
        acceptBtnLabel: 'OK',
      })
      router.replace('/jobs')
    }
    const showRequestAttemptGrantedDialog = async (
      resolve: (value?: unknown) => void,
      reject: (value?: unknown) => void,
    ) => {
      const response = await confirm({
        type: 'info',
        title: 'Attempt request successful',
        message: `Your request for an attempt has been granted successfully. Please use the Restart button to proceed with the interview.`,
        acceptBtnLabel: 'Restart interview',
        rejectBtnLabel: 'Cancel',
      })
      if (response.accepted) {
        resolve(true)
      } else reject()
    }

    const setJobcodeDataByBookingId = (data: Jobcode[]) => {
      console.log('data: ', data)
      jobcodeDataByBookingId.value = data
    }

    return {
      jobcodeData,
      initiating,
      inviteInfo,
      interviewTrackingData,
      restartsLeft,
      noRedosLeft,
      updateJC,
      deleteJCQuestion,
      isEndlessRestartAndRedos,
      interviewQuestions,
      continueIL,
      uploadVideo,
      createJC,
      saveAIGeneratedJobcode,
      upsertJobcode,
      cloneJobcode,
      isJCPro,
      jobcodeGeneralInfo,
      jobcodeSettings,
      showRequestAttemptDialog,
      videosRecorded,
      removeQuestionVideo,
      uploadQuestionVideo,
      jobcodePublish,
      onboardingVideo,
      mergeType,
      isMissingQuestionVideos,
      JCEval,
      transcriptionLanguage,
      aiAnalysisFieldOfActivity,
      precireOptimal,
      fetchPrecireOptimal,
      removeVideo,
      compatibleBrowserList,
      showBrowserCompatPopup,
      isBrowserOutdated,
      jobCodeQuestions,
      getJobCodeByBookingId,
      getJobcodeById,
      jobcodeDataByBookingId,
      setJobcodeDataByBookingId,
      initiateInterview,
      saveOptin,
      requestAttempt,
      saveInterviewTrackData,
      setNumberOfRestarts,
      setQuestionInfo,
      setRedosInfo,
      checkForRestartsOrContinue,
      toggleRequestAttemptDialog,
      updateTrimmingInformation,
    }
  },
  { persist: true },
)
