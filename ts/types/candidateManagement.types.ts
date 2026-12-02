import type {
  CandidateDoc,
  CandidateEducation,
  CandidateLang,
  CandidatePracticalExp,
  CandidateSkill,
} from './candidate.types'
import type { ID } from './general.types'

// Nested type for elements in the 'CandidatePracExp' array
interface CandidatePracticalExperience {
  fromYear: string
  createdBy: string
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  numberofEmployees: string
  companyName: string
  focus: string
  toMonth: string
  employmentType: string
  fromMonth: string
  fieldOfActivity: string
  toYear: string
  typeOfHiring: string
  position: string
  careerStage: string
  industry: string
  area: string
  website: string
}

// Nested type for elements in the 'Skill' array
interface _CandidateSkill {
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  skillLabel: string
  createdBy: string
}

// Nested type for elements in the 'User' array
interface UserDetail {
  _id: {
    $oid: string // MongoDB Object ID
  }
  firstName: string
  userType: string
  lastName: string
  isAuthProvider: boolean
  defaultLanguage: string
}

// Nested type for elements in the 'CandidateLang' array
interface CandidateLanguage {
  expertLevel: string
  expertLevelScore: number
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  languageName: string
  createdBy: string
}

// Main interface for the profile object
export interface CompanyCandidateProfile {
  corporateIdentityCandidate: boolean
  dataStoredIndefinite: boolean
  userEmail: string
  cProfileView: number
  closeUP: boolean
  company: string
  CandidatePracExp: CandidatePracticalExperience[]
  interHigestGraduation: string
  cAddress: string
  profileSharing: boolean
  Application: any[] // Empty array in the example, using 'any[]'
  skillsIndex: string[]
  numberOfInterviewDone: number
  Skill: CandidateSkill[]
  userFirstName: string
  careerStage: string
  User: UserDetail[]
  closeUpEnrollType: string
  cProfilePic: string
  CandidateLang: CandidateLanguage[]
  reuseVideoInterview: boolean
  profession: string
  cProfileVideoView: number
  rsLikes: number
  CandidateDoc: any[] // Empty array in the example, using 'any[]'
  payMethodCloseUP: string
  companyId: string
  educationType: string
  cProfileVideo: string
  candidateNationality: string
  candidateDOB: string
  universityName: string
  mergeStatus: string
  closeUpView: number
  userLastName: string
  recruiterEdit: boolean
  interCourseofStudies: string
  closeUpConnected: boolean
  preferdTypeOfHiring: string
  cTelephone: string
  mergeProfileVideo: string
}

export type VideoAnswer = {
  questionNo: number
  bookingId: number
  isTrimmed: boolean
  createdDate: {
    $date: string // ISO 8601 string, e.g., "2024-08-06T13:44:09.601Z"
  }
  candidateEmail: string
  trimStartTime: number
  questionText: string
  videoLength: number
  userAgent: string
  videoFile: string // URL string
  trimEndTime: number
  isLastAnswer: boolean
}

export type InviteListEmailSent = {
  resendDate: { $date: string }
  resendNumber: number
  emailNumber: number
  emailDate: { $date: string }
}

export type InviteListCandidate = {
  acceptedAt: { $date: string }
  candidateNumber: number
  uniqueId: string
  recruiterCancelled: boolean
  accepted: boolean
  interviewDone: boolean
  firstName: string
  candidateEmail: string
  status: string
  resentMail: any
  resentDate: any
  origInvDate: any
  invitationDate: any
  lastReminderDate: any
  interviewDoneEmail: string
  lastName: string
  emailTemplateType: string
  candidateCancelled: boolean
  sentReminder: boolean
  uniqueLink: string
  emailSent: InviteListEmailSent[]
  requestAttemptList: any[]
}

export type InviteList = {
  candidateList: InviteListCandidate[]
  _id: { $oid: string }
  bookingId: number
  updatedBy: string
  jobCodeTitle: string
  jobCodeId: string
  updatedAt: { $date: string }
  serverRoute: string
  createdBy: string
  createdAt: { $date: string }
}

export type CommentPayload = {
  bookingId: string
  companyId: string
  recruiterEmail: string
  rating: number
  comments: string
  candidateEmail: string
  productType: string
  id: string
  jobCodeId: string
}

export type UpdateCommentPayload = {
  commentId: string
  bookingId: string
  rating: number
  comments: string
  candidateEmail?: string
}

export type Comment = {
  comments: string
  _id: {
    $oid: string // MongoDB ObjectId string
  }
  rating: number
  dateTime: {
    $date: string // ISO 8601 date string
  }
  updated: boolean
  recruiterInfo: Array<{
    defaultLanguage: string
    recInfo: Array<{
      compId: string
      recruiterRole: string
      recruiterEmail: string
      recDesignation: string
      recPublish: boolean
      profilePic: string // URL string
      recruiterDepartment: Array<any> // Can be more specific if you know the type of department
      companyId: {
        $oid: string // MongoDB ObjectId string
      }
      slNo: number
      recMajorContact: boolean
      recContact: string
      candidateListApi: boolean
    }>
    lastName: string
    isAuthProvider: boolean
    firstName: string
  }>
}

/**
 * A row of `GET /v1/jobcode/bybookingid/appliedcandidate/comments/all`: the same fields as a
 * per-candidate {@link Comment}, plus the candidate it belongs to (used to group the rows).
 */
export type BookingComment = Comment & { candidateEmail: string }

/**
 * Describes the innermost score and percentile object.
 */
interface ResultDetail {
  percentile: number
  score: number
}

/**
 * Describes an individual result item within the precireResult array.
 */
export interface PrecireResultItem {
  resultDetails: ResultDetail[]
  slNo: number
  results: string
}

/**
 * Describes the main data object within the root array.
 */
export interface PrecireData {
  precireResultDate: {
    /** This appears to be a MongoDB/BSON date format.
     * In your application, you would typically parse this string into a Date object.
     */
    $date: string
  }
  precireResult: PrecireResultItem[]
  transcribeText: string
}

/**
 * The root type, which is an array of PrecireData objects.
 */
type PrecireReport = PrecireData[]

export type AppliedListItem = {
  created_at: {
    $date: string // ISO 8601 date string
  }
  canDocs: Array<{
    slNo: number
    docType: string
    id: {
      $oid: string // MongoDB ObjectId string
    }
    docURL: string // URL string
  }>
  jobcodeAppliedDate: {
    $date: string
  }
  companyId: {
    $oid: string
  }
  video_path: string // URL string
  lastName: string
  canStatus: number
  firstName: string
  jobCodeTitle: string
  PrecireData: PrecireReport // Based on the empty array, you might refine this if you know the content
  copied: boolean
  jobadAppliedDate: {
    $date: string
  }
  candidateProfilePic: string // URL string
  candidateProfileVideo: string // URL string (empty in example)
  jobCodeId: string
  bookingId: number
  candidate: Array<{
    firstName: string
    _id: {
      $oid: string
    }
    canInfo: Array<{
      closeUP: boolean
      dataStoredIndefinite: boolean
      interCourseofStudies: string
      cProfileView: number
      reuseVideoInterview: boolean
      mergeStatus: string
      closeUpView: number
      rsLikes: number
      cProfileVideo: string // URL string (empty in example)
      userFirstName: string
      payMethodCloseUP: string
      mergeProfileVideo: string // URL string (empty in example)
      userLastName: string
      recruiterEdit: boolean
      interHigestGraduation: string
      closeUpConnected: boolean
      cProfilePic: string // URL string
      companyId: string
      cTelephone: string
      preferdTypeOfHiring: string
      educationType: string
      candidateDOB: string
      profession: string
      company: string
      numberOfInterviewDone: number
      closeUpEnrollType: string
      skillsIndex: Array<string>
      careerStage: string
      cProfileVideoView: number
      corporateIdentityCandidate: boolean
      profileSharing: boolean
      cAddress: string
      candidateNationality: string
      universityName: string
    }>
    email: string
    lastName: string
    defaultLanguage: string
    isAuthProvider: boolean
  }>
}

type GenerateLinkInfo = {
  companyId: string
  email: boolean
  videoInterview: boolean
  targetLastName?: string // Optional string
  targetCompanyName?: string // Optional string
  expired: boolean
  viewCount: number
  showroomBusinessConsent: boolean
  updatedBy: string
  updatedDate: Date
  bookingIdList: number[]
  consentDateTime: Date
  amountOfOpenings: number
  phoneNumber: boolean
  linkTypePublic: boolean
  name: boolean
  candidateEmailList: string[]
  createdDate: Date
  requestDate: Date
  profileVideo: boolean
  bookingId: number
  certificates: boolean
  precire: boolean
  requestedByClient: boolean
  skills: boolean
  validityDays: number
  graduation: boolean
  education: boolean
  jobCodeTitle: string
  booked: unknown[] // Assuming an array of some type
  linkIdCan: string
  genreatedLink: string
  showroomPrivacyConsent: boolean
  profileImage: boolean
  address: boolean
  recEmail: string
  targetEmail: string
  createdBy: string
  practicalExperiences: boolean
  languages: boolean
  showroomTitle?: string // Optional string
  targetFirstName?: string // Optional string
}

export type CompanyInfo = {
  companyLogo?: string // Optional string
  recLastName: string
  recFirstName: string
  companyName: string
  recProfilePic?: string // Optional string
  recEmail: string
}

type Candidate = {
  firstName: string
  lastName: string
  canInfo?: CanInfo[] // Array of CanInfo can be optional
}

type CanInfo = {
  cProfileVideo?: string // Optional string
  cAddress?: string // Optional string
  cProfilePic?: string // Optional string
  interHigestGraduation?: string // Optional string
  interCourseofStudies?: string
  universityName?: string
  candidateNationality?: string
  cTelephone?: string // Optional string
}

export type CandidateStatus = {
  en_status: string
  status_id: number
}

// POST v2/candidatemanagement/setstatus. `notifyCandidate` opts in to the
// status-change email (backend sends only for status 1-4 and when it changed).
// `mailSubject`/`mailBody`/`mailLanguage` (all three or none) send the recruiter's
// reviewed text instead of the backend template; ignored without `notifyCandidate`.
export type SetStatusPayload = {
  bookingId: string | number
  canStatus: number
  candidateEmail: string
  notifyCandidate?: boolean
  mailSubject?: string
  mailBody?: string
  mailLanguage?: StatusMailLanguage
}

export type StatusMailLanguage = 'en' | 'de'

// Plain text: greeting, paragraphs and sign-off separated by blank lines.
// The backend adds the company logo and the privacy/imprint footer.
export type StatusMailDraft = {
  subject: string
  body: string
}

// What the recruiter chose to send from the review dialog.
export type StatusMailChoice = StatusMailDraft & { language: StatusMailLanguage }

// POST v2/candidatemanagement/statusmail/preview
export type StatusMailPreviewPayload = {
  bookingId: string | number
  canStatus: number
  candidateEmail: string
}

export type StatusMailPreview = {
  // Language of the candidate's video interview (what the template mail would use).
  language: StatusMailLanguage
  drafts: Record<StatusMailLanguage, StatusMailDraft>
  to: string
  fromName: string | null
  fromEmail: string
  replyTo: string | null
  // Company recruiters who get a hidden copy.
  bccCount: number
}

// Limits the backend enforces on an edited mail (characters, after trimming).
export const STATUS_MAIL_MAX_SUBJECT = 200
export const STATUS_MAIL_MAX_BODY = 10_000

export type SharedCandidateDetail = {
  // Key can be any string (represents the index in JSON)
  canSkill: CandidateSkill[]
  candidate: Candidate[]
  PrecireData?: unknown[] // Any type because the structure is unclear
  canPracExp: CandidatePracticalExp[]
  canDocs: CandidateDoc[]
  canLang: CandidateLang[]
  video_path: string
  _id?: ID // Optional string (seems like an object ID)
  candidateEmail: string
  candidateDOB: Date
  canEdu?: CandidateEducation[] // Array of Education can be optional
}

export type SharedCandidatesResponse = {
  [key: string]: SharedCandidateDetail | GenerateLinkInfo | CompanyInfo
}
