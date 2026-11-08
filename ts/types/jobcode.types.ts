export type JobcodeResponse = Array<Jobcode | InviteInfo>

export interface MongoId {
  $oid: string
}

export interface CandidateScores {
  experience: number
  overall: number
  relevance: number
  skills_match: number
}

/** `POST metru/v3/ai/jobcode/precire-optimal` (imap `src/ai_jobcode/precire_optimal.rs`). */
export interface PrecireOptimalResponse {
  booking_id: number
  generated_at: string
  /** Lowercase construct key (`positive`, `self_confident`, …) → optimal percentile 1–100. */
  optimal: Record<string, number>
}

export interface CandidateEvaluation {
  candidate_id: string
  summary: string
  candidate_email: string
  scores: CandidateScores
}

export interface AIEvaluation {
  _id: MongoId
  booking_id: number
  company_id: MongoId
  // Keeping the key as 'candidate_evalution' to match your API's spelling
  candidate_evalution: CandidateEvaluation[]
}

// If you are fetching a list:
export type AIEvaluationList = AIEvaluation[]

export type Jobcode = {
  updated_at: CreatedAt
  enableTranscription: boolean
  precireRecommended: unknown[]
  qr_code: string
  aiFieldOfActivity: string
  Booking: Booking[]
  company: Company[]
  JobReel: unknown[]
  publishDate: CreatedAt
  dynamicLink: string
  completeIL: boolean
  onBoardingDescription: string
  created_at: CreatedAt
  RecruiterInfo: RecruiterInfo[]
  activ: boolean
  OpenApiEvaluation?: AIEvaluationList
  onBoardingTitle: string
  webexRooms: WebexRooms
  precirePriority: string[]
  requestAttemptQty: number
  archived: boolean
  expired: boolean
  onBoardingVideoLink: string
  isDelete: boolean
  requestAttemptManual: boolean
  questions: Question[]
  companyId: ID
  uploadInterview: boolean
  uploadIL: boolean
  _id: ID
  mergingOption: string
  proType: string
  expiredDate: CreatedAt
  jobCodeDepartment: string[]
  runtime: number
  selectedLanguage: string
  candidate_count: number
  allowAttempts: number
  scannedList: unknown[]
  qr_count: number
  jobcode_title: string
  continueIL: boolean
  dynamicText: string
}

export type Booking = {
  paidBool: boolean
  categoryNo: number
  isDelete: boolean
  categorySerial: number
  mainProduct: string
  isConnectedProduct: boolean
  jobReelTag: boolean
  connectedProductBookingId: number
  jobReelCreated: boolean
  isPrecire: boolean
  bookingId: number
  applicantLimit: number
  archived: boolean
  jobReelLink: string
}

export type InterviewQuestion = {
  questionViewTime: number
  question_text_path?: string
  bookingId?: number
  questionAnswerTime: number
  video_path_2?: string
  numberOfRedo: number | string
  video_path: string
  jobCodeId?: string
  question_text: string
  _id?: {
    $oid: string
  }
  question_no: number
  delete?: boolean
}

export type RecruiterInfo = {
  lastName: string
  recInfo: RecInfo[]
  firstName: string
  defaultLanguage: string
}

export type RecInfo = {
  slNo: number
  recruiterDepartment: unknown[]
  recContact: string
  compId: string
  profilePic: string
  recruiterRole: string
  candidateListApi: boolean
  recDesignation: string
  companyId: ID
  recPublish: boolean
  recMajorContact: boolean
  recruiterEmail: string
}

export type ID = {
  $oid: string
}

export type Company = {
  companyImprints: string
  companyPrivacy: string
  companyHeadquater: string
  companyUploadedVideo: string
  numberofEmployees: string
  companyPreviewImage: string
  companyEmbedVideo: string
  compType: string
  companyWebsite: string
  outroVideo: string
  prescreeIntegration: boolean
  candidateEdit: boolean
  showRoomBusinessTerms: string
  hrAgency: string
  corporateIdentityStyleDetails: CorporateIdentityStyleDetail[]
  showRoomPrivacyTerms: string
  companyTelephone: string
  compName: string
  enableShowRoom: boolean
  dossierEnabledDate: CreatedAt
  companyFoundingDate: CreatedAt
  reuseVideoInterview: boolean
  isActive: boolean
  companyDepartment: unknown[]
  corporateIdentityStyle: boolean
  companyTermsCondition: string
  dossierEnabled: boolean
  videoInterviewDownload: boolean
  companyLocations: unknown[]
  companyThumbnail: string
  companyId: string
  companyImageGallery: string[]
  bookingEnabled: boolean
  progressFlowEnabled: boolean
  companyCloseUp: boolean
  dossierValidityDays: number
  corporateIdentityLink: string
  webexIntgreation: boolean
  companyLogo: string
  createdDate: CreatedAt
  openerVideo: string
}

export type CreatedAt = {
  $date: Date
}

export type CorporateIdentityStyleDetail = {
  primaryColor1: string
  primaryColor3: string
  secondaryColor1: string
  primaryColor2: string
  secondaryColor3: string
  fontStyle: string
  fontUrl: string
  secondaryColor2: string
}

export type Question = {
  questionViewTime: number
  jobCodeId: string
  video_path: string
  question_no: number
  numberOfRedo: number
  bookingId: number
  questionAnswerTime: number
  question_text_path: string
  video_path_2: string
  question_text: string
  _id: ID
  delete: boolean
} & {
  arrIndex: number
  vidDuration: number
  numberOfRedo: number
  questionAnswerTime: number
  questionViewTime: number
}

export type InterviewTrackingData = {
  forceRestartAmt: number
  ipAddress?: string
  questionTrackRA: QuestionTrackRA[]
  updatedAt?: Date
  amtOfAttempt: number
  deviceId?: string
  bookingId?: number
  jobCodeId?: string
  attemptConsumed: number
  pendingRA?: boolean
  newCandidate?: boolean
  _id?: string
  amtOfRequestAttempt: number
  forceRestartBool?: boolean
  channelType?: string
  agreedToTerms?: boolean
  declineCount?: number
  interviewState?: string
  createdAt?: Date
  uniqueId?: string
  candidateEmail?: string
  amtOfQuestions?: number
  totalQuestions?: number
  restartAllowed?: number
  redosAllowed?: number
  companyId?: string
}

export type QuestionTrackRA = {
  uploadLink: string
  amtOfTries: number
  triesConsumed: number
  accessLink: string
  uploaded: boolean
  questionNo: number
}

export type WebexRooms = {
  roomTitle: string
  roomId: string
}

export type InviteInfo = {
  updatedAt?: CreatedAt
  candidateList?: CandidateList
  jobCodeId?: string
  createdAt?: CreatedAt
  _id?: ID
  createdBy?: string
  jobCodeTitle?: string
  updatedBy?: string
  bookingId?: number
  serverRoute?: string
}

export type CandidateList = {
  candidateEmail?: string
  lastName?: string
  candidateNumber?: number
  uniqueId?: string
  acceptedAt?: CreatedAt
  firstName?: string
  emailSent?: EmailSent[]
  recruiterCancelled?: boolean
  interviewDone?: boolean
  interviewDoneEmail?: string
  sentReminder?: boolean
  candidateCancelled?: boolean
  emailTemplateType?: string
  uniqueLink?: string
  accepted?: boolean
  requestAttemptList?: unknown[]
}

export type EmailSent = {
  resendNumber?: number
  emailDate?: CreatedAt
  emailNumber?: number
  resendDate?: CreatedAt
}

export type JobcodeRequestParams = { id: string; uniqueId?: string }
export type JobcodeOptinParams = { bookingId: number; email: string }
export type InterviewTrackingDataParams = {
  attemptRequest?: boolean
  firstName?: string
  lastName?: string
  requestMessage?: string
  bookingId?: number
  companyId?: string
  candidateEmail?: string
}

export type RecordedVideo = {
  file: File
  fileName: string
  duration: number
  questionNo: number
  arrIndex: number
  videoFile?: string
  videoLength?: number
  isTrimmed?: boolean
  trimStartTime?: number
  trimEndTime?: number
  isLastAnswer?: boolean
  bookingId?: number
}

export type TrimmingInformationPayload = {
  bookingId?: number
  questionNo: number
  isTrimmed?: boolean
  trimStartTime?: number
  trimEndTime?: number
  isLastAnswer?: boolean
}
