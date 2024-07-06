import type { ApiDate, DefaultLanguage, ID, ProgressFlowUpdateAction } from './general.types'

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
  userEmail?: string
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
  cProfileVideo: string | null
  cProfilePic: string | null
  mergeStatus: string
  companyId: string
  closeUpConnected: boolean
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
  interHigestGraduation: string
  preferdTypeOfHiring: string
  cAddress: string
  cTelephone: string
  profileSharing: boolean
  candidateNationality: string
  candidateDOB: string
  closeUpConnected?: boolean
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
}

export type AddExperiencePayload = {
  position: string
  fieldOfActivity: string
  employmentType: string
  careerStage: string
  focus: string
  companyName: string
  industry: string
  numberofEmployees: string
  website: string
  fromMonth: string
  fromYear: string
  /**
   * A string representing the month. Example: "01". Can be "-1" if the candidate is currently working there.
   */
  toMonth: string
  /**
   * A string representing the year. Example: "2024". Can be "-1" if the candidate is currently working there.
   */
  toYear: string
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
  university: string
  focus: string
  graduationType: string
  courseName: string
  courseFromMonth: string
  courseFromYear: string
  courseToMonth: string
  courseToYear: string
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
  languageName: string
  expertLevel: string
  expertLevelScore: number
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
  [key: string]: string | ApiDate | ID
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
  [key: string]: string | ApiDate | ID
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
  interHigestGraduation: string
  preferdTypeOfHiring: string
  cAddress: string
  cTelephone: string
  profileSharing: boolean
  candidateNationality: string
  candidateDOB: string
  closeUpConnected?: boolean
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
}

export type AddExperiencePayload = {
  position: string
  fieldOfActivity: string
  employmentType: string
  careerStage: string
  focus: string
  companyName: string
  industry: string
  numberofEmployees: string
  website: string
  fromMonth: string
  fromYear: string
	/**
	 * A string representing the month. Example: "01". Can be "-1" if the candidate is currently working there.
	 */
  toMonth: string
  /**
   * A string representing the year. Example: "2024". Can be "-1" if the candidate is currently working there.
   */
  toYear: string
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
  university: string
  focus: string
  graduationType: string
  courseName: string
  courseFromMonth: string
  courseFromYear: string
  courseToMonth: string
  courseToYear: string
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
  languageName: string
  expertLevel: string
  expertLevelScore: number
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
  [key: string]: string | ApiDate | ID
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
  [key: string]: string | ApiDate | ID
}

type CandidateProfilePic = {
  cProfilePic: string
}

type CandidateCloseUp = {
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
  // evaluatedResult: any[] TODO update the "any" declaration (ask backend)
  evaluatedLanguage: string
  updatedBy: string
  metruAccessible: boolean
  candidateAccessible: boolean
}

type CandidateDoc = {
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

type CandidateInfo = {
  isAuthProvider: boolean
  defaultLanguage: DefaultLanguage
  email: string
  lastName: string
  _id: ID
  firstName: string
}

type CorporateIdentityStyleDetail = {
  secondaryColor3: string
  fontStyle: string
  secondaryColor2: string
  fontUrl: string
  primaryColor3: string
  secondaryColor1: string
  primaryColor1: string
  primaryColor2: string
}

type CanProgressFlow = {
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

type FileDetail = {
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

type CorporateInfo = {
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
