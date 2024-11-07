import type {
  CandidateDoc,
  CandidateEducation,
  CandidateLang,
  CandidatePracticalExp,
  CandidateSkill,
} from './candidate.types'
import type { ID } from './general.types'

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

type CompanyInfo = {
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
