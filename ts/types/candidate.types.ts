import type { ApiDate, DefaultLanguage, ID, ProgressFlowUpdateAction } from "./general.types"

/**
 * Response type for API endpoint V1 "https://mdevstage.de/v1/profile/candidate/candidateinfo"
 */
export type CandidateInfoResponse = {
  canPic: CandidateProfilePic
  email: string
  lastname: string
  _id: ID
  firstname: string
}[]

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
  corporateInfo: CorporateInfo[]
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
}[]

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

type CandidateSkill = {
  userEmail: string
  createdBy: string
  createdDate: ApiDate
  _id: ID
  skillLabel: string
}

type CandidatePracticalExp = {
  industry: string
  fieldOfActivity: string
  userEmail: string
  companyName: string
  _id: ID
  fromMonth: string
  website: string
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
  toMonth: string
}

type CandidateLang = {
  userEmail: string
  expertLevelScore: number
  expertLevel: string
  _id: ID
  createdBy: string
  createdDate: ApiDate
  languageName: string
}

type CandidateEducation = {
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