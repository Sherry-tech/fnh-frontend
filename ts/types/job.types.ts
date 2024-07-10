import type { Company } from "./company.types"
import type { ApiDate, ID } from "./general.types"

/**
 * Response type for API endpoint:
 * V1: "https://mdevstage.de/v2/jobad/search/app?count=count&page=page&candidateEmail=candidateEmail"
 */
export type OpenJobsResponse = {
  SearchResult: SearchResult[]
  Marked: Applied[]
  ApplicationType: ApplicationType
  Count: Count[]
  Applied: Applied[]
}

export type OpenJobsPayload = {
  count: number
  page: number
	candidateEmail: string
}

export type SearchResult = {
  companyId: ID
  businessInfoToCandidate: string
  candidate_count: number
  isDelete: boolean
  jobTitle: string
  jobLocation: string
  fieldOfActivity: string[]
  employeeBenefits: string
  jobReelLink: string
  tags: string[]
  companyName: string
  website: string
  Company: Company[]
  publishDate: ApiDate
  graduationType: string
  updatedDate: ApiDate
  expiredDate: ApiDate
  uploadedVideoLink: string
  previewImages: string[]
  markedCandidateEmail: string[]
  linkCompanyProfileVideo: boolean
  presentYourCompany: string
  recruitersList: RecruitersList[]
  activ: boolean
  taskDescription: string
  businessType: string[]
  thumbNailLink: string
  createdDate: ApiDate
  JobCode: JobCode[]
  isApplied: boolean
  _id: ID
  updatedBy: string
  otherVideoURL: string
  Booking: Booking[]
  jobAdViewCount: number
  salaryType: string
  createdBy: string
  salary: string
  appliedCandidateEmail: string[]
  expired: boolean
  position: string
  internalReference: string
  bookingId: number
  employmentType: string
  requiredQualification: string
  careerStage: string
  archived: boolean
  jobAdDepartment: string[]
}

type ApplicationType = {
  appliedCandidate: AppliedCandidate[]
}

type AppliedCandidate = {
  jobCodeId: string
  jobAdId?: string
}

type Applied = {
  companyId: ID
  businessInfoToCandidate: string
  candidate_count: number
  isDelete: boolean
  jobTitle: string
  jobLocation: string
  fieldOfActivity: string[]
  employeeBenefits: string
  jobReelLink: string
	/**
	 * // TODO - Check and update the type!
	 */
  tags: unknown[]
  companyName: string
  website: string
  Company: Company[]
  publishDate: ApiDate
  graduationType: string
  updatedDate: ApiDate
  expiredDate: ApiDate
  uploadedVideoLink: string
	/**
	 * // TODO - Check and update the type!
	 */
  previewImages: unknown[]
  markedCandidateEmail: string[]
  linkCompanyProfileVideo: boolean
  presentYourCompany: string
  recruitersList: RecruitersList[]
  activ: boolean
  taskDescription: string
  businessType: string[]
  thumbNailLink: string
  createdDate: ApiDate
  _id: ID
  updatedBy: string
  otherVideoURL: string
  Booking: Booking[]
  jobAdViewCount: number
  salaryType: string
  createdBy: string
  salary: string
  appliedCandidateEmail: string[]
  expired: boolean
  position: string
  internalReference: string
  bookingId: number
  employmentType: string
  requiredQualification: string
  careerStage: string
  archived: boolean
	/**
	 * // TODO - Check and update the type!
	 */
  jobAdDepartment: unknown[]
}

type Booking = {
  isActive: boolean
  companyId: ID
  createdDate: ApiDate
  _id: ID
  jobReelLink: string
  companyName: string
  jobReelCreated: boolean
  isPrecire: boolean
  categoryNo?: number
  jobReelTag: boolean
  createdBy: string
  productType: ProductType
  bookingDate: ApiDate
  mainProduct: MainProduct
  applicantLimit: number
  isConnectedProduct: boolean
  expired: boolean
  runTime: number
  bookingId: number
  paidBool?: boolean
  categorySerial?: number
  connectedProductBookingId: number
  isDelete?: boolean
  archived: boolean
  amt?: number
}

enum MainProduct {
  JobAdvertisement = 'Job Advertisement',
}

enum ProductType {
  JobAd = 'JobAd +',
  JobAdvertisementJobreel = 'Job Advertisement | Jobreel',
  ProductTypeJobAd = 'JobAd',
}

type RecruitersList = {
  recFirstName: string
  recLastName: string
  recruiterRole: RecruiterRole
  recruiterEmail: string
  recruiterProfilePic: string
}

enum RecruiterRole {
  Admin = 'Admin',
  User = 'User',
}

type Count = {
  count: number
  _id: CountID
}

type CountID = {
  count: null
}

type JobCode = {
  companyId: ID
  candidate_count: number
  mergingOption: string
	/**
	 * // TODO - Check and update the type!
	 */
  precireRecommended: unknown[]
  requestAttemptManual: boolean
  continueIL: boolean
  completeIL: boolean
  qr_code: string
  uploadIL: boolean
  webexRooms: WebexRooms
  uploadInterview: boolean
  publishDate?: ApiDate
  expiredDate: ApiDate
  selectedLanguage: string
  activ: boolean
  dynamicText: string
  runtime: number
  enableTranscription: boolean
  allowAttempts: number
  updated_at: ApiDate
  created_at: ApiDate
  _id: ID
  updatedBy: string
  qr_count: number
  onBoardingTitle: string
  precirePriority: PrecirePriority[]
  proType: string
  createdBy: string
  onBoardingVideoLink: string
  dynamicLink: string
  jobcode_title: string
  expired: boolean
  requestAttemptQty: number
  bookingId: number
  isDelete: boolean
  onBoardingDescription: string
  archived: boolean
  jobCodeDepartment: string[]
}

enum PrecirePriority {
  Positive = 'positive',
  Reliable = 'reliable',
  Supportive = 'supportive',
}

type WebexRooms = {
  roomId: string
  roomTitle: string
}
