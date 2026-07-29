import type { CorporateIdentityStyleDetail } from './company.types'
import type { ApiDate, DefaultLanguage, ID, ProgressFlowUpdateAction } from './general.types'
import type { CloseupPages } from './closeup.types'
import type { RouteLocationRaw } from 'vue-router'
import type { PrecireResultItem } from './candidateManagement.types'

/**
 * Response type for API endpoint V1 "https://mdevstage.de/v1/profile/candidate/candidateinfo"
 */
export type CandidateInfoResponse = {
  canPic: CandidateProfilePic
  email: string
  lastName: string
  _id: ID
  firstName: string
}

/**
 * Response type for API endpoints:
 * V1: "https://mdevstage.de/v1/profile/candidate/candidatedetails"
 * V2: "https://mdevstage.de/v2/profile/candidate/findbyid?candidate_id=candidate_id"
 */
export type CandidateDetailsResponse = {
  cProfileView: number
  mergeProfileVideo: string
  cTelephone: string
  corporateIdentityCandidate: boolean
  _id: ID
  closeUpEnrollType: string
  payMethodCloseUP: string
  numberOfInterviewDone: number
  rsLikes: number
  canPracExp: CandidatePracticalExp[]
  CanProgressFlow: CanProgressFlow[]
  profileSharing: boolean
  educationType: string
  canSkill: CandidateSkill[]
  dataStoredIndefinite: boolean
  interHigestGraduation: string
  skillsIndex: string[]
  userFirstName: string
  preferdTypeOfHiring: string
  canDocs: CandidateDoc[]
  interCourseofStudies: string
  cProfileVideoView: number
  canLang: CandidateLang[]
  userEmail: string
  canEdu: CandidateEducation[]
  CandidateCloseUp: CandidateCloseUp[]
  cAddress: string
  userLastName: string
  recruiterEdit: boolean
  reuseVideoInterview: boolean
  candidateNationality: string
  canInfo: CandidateInfo[]
  corporateInfo?: CorporateInfo[]
  universityName: string
  careerStage: string
  company: string
  closeUpView: number
  closeUP: boolean
  profession: string
  candidateDOB: string
  cProfileVideo: string
  cProfilePic: string
  mergeStatus: string
  companyId: string
  closeUpConnected: boolean
}

export type CandidateDetailsByIdResponse = CandidateDetailsResponse & {
  Closeup: CandidateDetailsResponse['CandidateCloseUp']
  CloseupPages: CandidateDetailsPrivateResponse['CloseupPages']
}

export type CandidateDetailsPrivateResponse = {
  updatedBy: string
  metruAccessible: true
  metruVideoCVPage: number
  createdAt: ApiDate
  upgradeDone: false
  candidateVideoSkills: string
  skillText: string
  candidatePDF: string
  metruVideoCoverLetterPage: number
  evaluatedField: string
  CloseupPages: CloseupPages[]
  updatedAt: ApiDate
  metruVideoSkills: string
  metruVideoSkillsPage: number
  expiryNotyficationCount: number
  candidateAccessible: boolean
  metruVideoCoverLetter: string
  candidateVideoCoverLetter: string
  _id: ID
  evaluatedLanguage: string
  candidateEmail: string
  metruPDF: string
  closeUpExpired: boolean
  coverLetterText: string
  cvText: string
  candidateVideoCV: string
  createdBy: string
  PurchaseRenewDate: ApiDate
  metruVideoCV: string
  upgradeCount: number
  evaluatedCount: number
  evaluatedResult: unknown[]
}

export type UpdateCandidateProfileResponse = {
  skillsIndex: string[]
  mergeStatus: string
  _id: string
  preferdTypeOfHiring: string
  interHigestGraduation: string
  universityName: string
  mergeProfileVideo: string
  interCourseofStudies: string
  closeUpEnrollType: string
  userLastName: string
  corporateIdentityCandidate: boolean
  rsLikes: number
  cProfilePic: string
  careerStage: string
  closeUpConnected: boolean
  company: string
  numberOfInterviewDone: number
  profession: string
  cProfileVideo: string
  candidateNationality: string
  recruiterEdit: boolean
  dataStoredIndefinite: boolean
  cTelephone: string
  companyId: string
  userEmail: string
  reuseVideoInterview: boolean
  candidateDOB: string
  educationType: string
  closeUpView: number
  cProfileView: number
  profileSharing: boolean
  closeUP: boolean
  userFirstName: string
  cProfileVideoView: number
  payMethodCloseUP: string
  cAddress: string
}

export type UpdateCandidateProfilePayload = {
  careerStage: string
  cProfilePic?: Blob
  interHigestGraduation?: string
  preferdTypeOfHiring?: string
  profession?: string
  company?: string
  candidateEmail?: string
  interCourseofStudies?: string
  universityName?: string
  cAddress?: string
  cTelephone?: string
  profileSharing?: boolean
  candidateNationality?: string
  candidateDOB?: string
  closeUpConnected?: boolean
  /**
   * CI candidates only. Consent flag on the candidate document that every recruiter-edit
   * endpoint gates on (`"recruiterEdit" == true`); defaults to false server-side and is
   * only writable through the candidate's own POST /v1/profile/candidate/update.
   * Set centrally in `candidateStore.updateProfile` — do not pass it per call site.
   */
  recruiterEdit?: boolean
}

export type AddSkillResponse = {
  createdBy: string
  /**
   * ISO date string. Example: "2024-06-26T13:39:18.542Z"
   */
  createdDate: string
  skillLabel: string
  _id: string
  userEmail: string
}

export type AddSkillPayload = {
  skillLabel: string
  candidateEmail?: string
}

export type AddExperiencePayload = {
  id: string
  candidateEmail?: string
  position: string
  fieldOfActivity: string
  employmentType: string
  careerStage?: string
  focus: string
  companyName: string
  industry: string
  numberofEmployees?: string
  website?: string
  fromMonth: string
  fromYear: string
  /**
   * A string representing the month. Example: "01". Can be "-1" if the candidate is currently working there.
   */
  toMonth?: string
  /**
   * A string representing the year. Example: "2024". Can be "-1" if the candidate is currently working there.
   */
  toYear?: string
}

export type AddExperienceResponse = {
  focus: string
  industry: string
  website: string
  userEmail: string
  createdBy: string
  fromYear: string
  companyName: string
  careerStage: string
  /**
   * A string representing the year. Example: "2024". Can be "-1" if the candidate is currently working there.
   */
  toYear: string
  fieldOfActivity: string
  employmentType: string
  _id: string
  typeOfHiring: string
  area: string
  numberofEmployees: string
  /**
   * A string representing the month. Example: "01". Can be "-1" if the candidate is currently working there.
   */
  toMonth: string
  /**
   * ISO date string. Example: "2024-06-26T13:39:18.542Z"
   */
  createdDate: string
  position: string
  fromMonth: string
}

export type AddEducationPayload = {
  id: string
  university: string
  focus: string
  graduationType: string
  courseName: string
  courseFromMonth: string
  courseFromYear: string
  courseToMonth: string
  courseToYear: string
  candidateEmail?: string
}

export type AddEducationResponse = {
  focus: string
  _id: string
  courseName: string
  userEmail: string
  courseToYear: string
  university: string
  createdBy: string
  graduationType: string
  /**
   * ISO date string. Example: "2024-06-26T13:39:18.542Z"
   */
  createdDate: string
  courseFromYear: string
  courseFromMonth: string
  courseToMonth: string
}

export type AddLanguagePayload = {
  id?: string
  languageName: string
  expertLevel: string
  expertLevelScore: number
  candidateEmail?: string
}

export type AddLanguageResponse = {
  _id: string
  languageName: string
  userEmail: string
  expertLevelScore: number
  createdBy: string
  /**
   * ISO date string. Example: "2024-06-26T13:39:18.542Z"
   */
  createdDate: string
  expertLevel: string
}

export type DeleteDocPayload = {
  /**
   * Property "docType" reflects the name of the uploaded file
   */
  docType: string
  id: string
}

export type CreateDocumentPayload = {
  /**
   * Property "docType" reflects the name of the uploaded file
   */
  docType: string
  documentfile: Blob
  candidateEmail?: string
}

export type CandidateSkill = {
  userEmail: string
  createdBy: string
  createdDate: ApiDate
  _id: ID
  skillLabel: string
}

export type CandidateLang = {
  userEmail: string
  expertLevelScore: number
  expertLevel: string
  _id: ID
  createdBy: string
  createdDate: ApiDate
  languageName: string
}

export type CandidateEducation = {
  userEmail: string
  courseFromMonth: string
  courseFromYear: string
  courseToYear: string
  focus: string
  _id: ID
  courseName: string
  createdBy: string
  graduationType: string
  createdDate: ApiDate
  university: string
  courseToMonth: string
  // index signature
  // [key: string]: string | ApiDate | ID
}

export type CandidatePracticalExp = {
  industry: string
  fieldOfActivity: string
  userEmail: string
  companyName: string
  _id: ID
  fromMonth: string
  website: string
  /**
   * A string representing the year. Example: "2024". Can be "-1" if the candidate is currently working there.
   */
  toYear: string
  employmentType: string
  careerStage: string
  typeOfHiring: string
  numberofEmployees: string
  focus: string
  area: string
  position: string
  createdBy: string
  fromYear: string
  createdDate: ApiDate
  /**
   * A string representing the month. Example: "01". Can be "-1" if the candidate is currently working there.
   */
  toMonth: string
  // index signature
  // [key: string]: string | ApiDate | ID
}

export type CandidateProfilePic = {
  cProfilePic: string
}

export type CandidateCloseUp = {
  createdAt: ApiDate
  candidateEmail: string
  updatedAt: ApiDate
  metruVideoCVPage: number
  candidateVideoCV: string
  closeUpExpired: boolean
  upgradeCount: number
  candidateVideoSkills: string
  candidatePDF: string
  metruVideoSkillsPage: number
  cvText: string
  expiryNotyficationCount: number
  createdBy: string
  upgradeDone: boolean
  skillText: string
  metruVideoCV: string
  metruVideoCoverLetter: string
  coverLetterText: string
  evaluatedCount: number
  PurchaseRenewDate: ApiDate
  evaluatedField: string
  candidateVideoCoverLetter: string
  metruPDF: string
  metruVideoCoverLetterPage: number
  metruVideoSkills: string
  evaluatedResult: { keyName: string; percentile: number; score: number; slNo: number }[]
  evaluatedLanguage: string
  updatedBy: string
  metruAccessible: boolean
  candidateAccessible: boolean
}

export type CandidateDoc = {
  docURL: string
  createdBy: string
  slNo: number
  createdDate: ApiDate
  /**
   * Property "docType" reflects the name of the uploaded file
   */
  docType: string
  _id: ID
}

export type CandidateInfo = {
  isAuthProvider: boolean
  defaultLanguage: DefaultLanguage
  email: string
  lastName: string
  _id: ID
  firstName: string
}

export type CanProgressFlow = {
  _id: ID
  newFlag: boolean
  firstName: string
  companyId: string
  candidateEmail: string
  lastName: string
  fileDetails: FileDetail[]
  candidateId: string
  updatedDate: ApiDate
}

export type FileDetail = {
  createdDate: ApiDate
  newFlag: boolean
  pfTitle: string
  pfStatus: string
  createdBy: string
  pfId: string
  updatedBy: string
  filePath: string
  updatedDate: ApiDate
  pfSLNo: number
  updateAction: ProgressFlowUpdateAction
}

export type PFFiles = {
  name: string
  slNo: number
  id: string
  status: 'missing' | 'new' | 'urgent' | 'not-required' | string
  docUrl: string
  loading: boolean
}

export type CorporateInfo = {
  companyId: string
  companyImprints: string
  companyImageGallery: string[]
  openerVideo: string
  progressFlowEnabled: boolean
  companyHeadquater: string
  createdDate: ApiDate
  companyUploadedVideo: string
  outroVideo: string
  bookingEnabled: boolean
  compName: string
  reuseVideoInterview: boolean
  companyLocations: string[]
  compType: string
  _id: ID
  companyThumbnail: string
  companyEmbedVideo: string
  companyFoundingDate: ApiDate
  corporateIdentityLink: string
  showRoomBusinessTerms: string
  hrAgency: string
  showRoomPrivacyTerms: string
  companyTermsCondition: string
  dossierEnabled: boolean
  webexIntgreation: boolean
  corporateIdentityStyle: boolean
  prescreeIntegration: boolean
  dossierEnabledDate: boolean
  isActive: boolean
  companyPreviewImage: string
  companyLogo: string
  companyWebsite: string
  enableShowRoom: boolean
  numberofEmployees: string
  companyDepartment: string[]
  candidateEdit: boolean
  corporateIdentityStyleDetails: CorporateIdentityStyleDetail[]
  companyTelephone: string
  companyPrivacy: string
  dossierValidityDays: number
  videoInterviewDownload: boolean
}

export type CloseupCard = {
  to: RouteLocationRaw
  backgroundUrl: string
  heading: string
  description: string
  isShopCard?: boolean
  price?: string
  reversed?: boolean
  imgRT?: boolean
  imgCenter?: boolean
}
