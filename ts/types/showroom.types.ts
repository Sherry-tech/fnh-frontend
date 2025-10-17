import type { CandidateEducation } from './candidate.types'

export type ShowroomPayload = {
  showroomTitle: string
  targetFirstName: string
  targetLastName: string
  targetCompanyName: string
  targetEmail: string
  linkTypePublic: boolean
  name: boolean
  email: boolean
  phoneNumber: boolean
  videoInterview: boolean
  address: boolean
  graduation: boolean
  profileVideo: boolean
  skills: boolean
  practicalExperiences: boolean
  education: boolean
  certificates: boolean
  languages: boolean
  profileImage: boolean
  precire: boolean
  id: string // The MongoDB $oid value is flattened to a string here
  bookingId: number
  bookingIdList: number[]
  candidateEmailList: string[]
  companyId: string
  generatedLink: string
}

export type Showroom = {
  expired: boolean
  certificates: boolean
  requestDate: {
    $date: string // ISO 8601 Date String
  }
  languages: boolean
  targetLastName: string
  practicalExperiences: boolean
  targetEmail: string
  linkIdCan: string
  address: boolean
  genreatedLink: string
  bookingId: number
  viewCount: number
  requestedByClient: boolean
  showroomPrivacyConsent: boolean
  videoInterview: boolean
  candidateEmailList: string[]
  profileVideo: boolean
  skills: boolean
  education: boolean
  profileImage: boolean
  amountOfOpenings: number
  linkTypePublic: boolean
  jobCodeTitle: string
  showroomBusinessConsent: boolean
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  name: boolean
  email: boolean
  validityDays: number
  graduation: boolean
  phoneNumber: boolean
  companyId: string
  consentDateTime: {
    $date: string // ISO 8601 Date String
  }
  targetCompanyName: string
  precire: boolean
  updatedDate: {
    $date: string // ISO 8601 Date String
  }
  _id: {
    $oid: string // MongoDB Object ID
  }
  booked: any[] // Empty array in the example, type is inferred as array of 'any' or specific if context allows
  showroomTitle: string
  targetFirstName: string
  recEmail: string
  updatedBy: string
  bookingIdList: number[]
  createdBy: string
}

// Nested type for elements in 'canSkill' array
interface CandidateSkill {
  _id: {
    $oid: string // MongoDB Object ID
  }
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  skillLabel: string
  createdBy: string
}

// Nested type for elements in 'canPracExp' array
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
  _id: {
    $oid: string // MongoDB Object ID
  }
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

// Nested type for elements in 'canDocs' array
interface CandidateDocument {
  _id: {
    $oid: string // MongoDB Object ID
  }
  docURL: string
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  slNo: number
  docType: string
  createdBy: string
}

// Nested type for elements in the 'canInfo' array (inside 'candidate' array)
interface CandidateInfo {
  cTelephone: string
  cAddress: string
  cProfileVideo: string
  interHigestGraduation: string
  cProfilePic: string
}

// Nested type for elements in 'candidate' array
interface CandidateDetail {
  canInfo: CandidateInfo[]
  lastName: string
  firstName: string
}

// Nested type for elements in 'canLang' array
interface CandidateLanguage {
  _id: {
    $oid: string // MongoDB Object ID
  }
  expertLevel: string
  expertLevelScore: number
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  languageName: string
  createdBy: string
}

// Main interface for the profile object
export interface CandidateProfile {
  _id: {
    $oid: string // MongoDB Object ID
  }
  bookingId: number
  PrecireData: any[] // Empty array in the example
  candidateEmail: string
  canSkill?: CandidateSkill[]
  canPracExp?: CandidatePracticalExperience[]
  video_path: string
  videoFile?: string
  canDocs?: CandidateDocument[]
  canEdu?: CandidateEducation[] // Empty array in the example
  candidate: CandidateDetail[]
  canLang?: CandidateLanguage[]
}

export interface RecruiterCompanyInfo {
  companyLogo: string
  recFirstName: string
  recLastName: string
  recEmail: string
  recProfilePic: string
  companyName: string
}

// Nested type for elements in the 'booked' array
interface BookingDetail {
  candidateEmail: string
  bookingId: number
}

// Main interface for the profile object
export interface LinkInfo {
  expired: boolean
  certificates: boolean
  requestDate: {
    $date: string // ISO 8601 Date String
  }
  languages: boolean
  targetLastName: string
  practicalExperiences: boolean
  targetEmail: string
  linkIdCan: string
  address: boolean
  genreatedLink: string
  bookingId: number
  viewCount: number
  requestedByClient: boolean
  showroomPrivacyConsent: boolean
  videoInterview: boolean
  candidateEmailList: string[]
  profileVideo: boolean
  skills: boolean
  education: boolean
  profileImage: boolean
  amountOfOpenings: number
  linkTypePublic: boolean
  jobCodeTitle: string
  showroomBusinessConsent: boolean
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  name: boolean
  email: boolean
  validityDays: number
  graduation: boolean
  phoneNumber: boolean
  companyId: string
  consentDateTime: {
    $date: string // ISO 8601 Date String
  }
  targetCompanyName: string
  precire: boolean
  updatedDate: {
    $date: string // ISO 8601 Date String
  }
  booked: BookingDetail[]
  showroomTitle: string
  targetFirstName: string
  recEmail: string
  updatedBy: string
  bookingIdList: number[]
  createdBy: string
}

// Nested type for elements in the 'booking' array
interface BookingDetail {
  candidateEmail: string
  bookingId: number
}

// Main interface for the data object
export interface BookingPayload {
  targetEmail: string
  bookingIdList: number[]
  booking: BookingDetail[]
  generatedLink: string
}

export type RequestAccessPayload = {
  targetEmail: string
  bookingIdList: number[]
  companyId: string
  candidateEmailList: string[]
  targetFirstName: string
  targetLastName: string
  targetCompanyName: string
}
