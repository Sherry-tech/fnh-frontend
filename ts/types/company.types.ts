import type { ApiDate, ID } from "./general.types"

export interface Company {
  companyImageGallery: string[]
  corporateIdentityStyle: boolean
  compType: string
  companyId: string
  companyFoundingDate: ApiDate
  companyUploadedVideo: string
  companyHeadquater: string
  companyPreviewImage: string
  companyLocations: string[]
  showRoomPrivacyTerms: string
  showRoomBusinessTerms: string
  progressFlowEnabled: boolean
  companyImprints: string
  companyWebsite: string
  bookingEnabled: boolean
  dossierValidityDays: number
  webexIntgreation: boolean
  dossierEnabled: boolean
  reuseVideoInterview: boolean
  isActive: boolean
  createdDate: ApiDate
  companyTermsCondition: string
  companyThumbnail: string
  enableShowRoom: boolean
  dossierEnabledDate: boolean | ApiDate
  _id: ID
  candidateEdit: boolean
  companyCloseUp?: boolean
  compName: string
  corporateIdentityStyleDetails: CorporateIdentityStyleDetail[]
  prescreeIntegration: boolean
  openerVideo: string
  numberofEmployees: string
  companyTelephone: string
  companyDepartment: string[]
  outroVideo: string
  companyPrivacy: string
  hrAgency: string
  videoInterviewDownload: boolean
  corporateIdentityLink: string
  companyEmbedVideo: string
  companyLogo: string
}

export type CorporateIdentityStyleDetail = {
  secondaryColor3: string
  fontStyle: string
  secondaryColor2: string
  fontUrl: string
  primaryColor3: string
  secondaryColor1: string
  primaryColor1: string
  primaryColor2: string
}