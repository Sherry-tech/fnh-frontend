type CorporateInfo = {
  showRoomBusinessTerms: string
  companyTelephone: string
  dossierValidityDays: number
  hrAgency: string
  numberofEmployees: string
  enableShowRoom: boolean
  companyTermsCondition: string
  companyImprints: string
  videoInterviewDownload: boolean
  companyId: string
  compType: string
  companyPrivacy: string
  progressFlowEnabled: boolean
  companyCloseUp: boolean
  companyPreviewImage: string
  companyFoundingDate: string
  compName: string
  companyWebsite: string
  openerVideo: string
  companyUploadedVideo: string
  corporateIdentityStyle: boolean
  bookingEnabled: boolean
  candidateEdit: boolean
  showRoomPrivacyTerms: string
  isActive: boolean
  companyDepartment: any[] // Array of departments (can be typed more specifically if needed)
  companyImageGallery: any[] // Array of images (can be typed more specifically if needed)
  webexIntgreation: boolean
  companyThumbnail: string
  prescreeIntegration: boolean
  corporateIdentityStyleDetails: {
    primaryColor1: string
    fontStyle: string
    fontUrl: string
    secondaryColor2: string
    secondaryColor1: string
    primaryColor2: string
    secondaryColor3: string
    primaryColor3: string
  }[] // Array of identity style details (can be typed more specifically if needed)
  dossierEnabled: boolean
  companyHeadquater: string
  companyLocations: any[] // Array of locations (can be typed more specifically if needed)
  dossierEnabledDate: string
  createdDate: string
  companyEmbedVideo: string
  corporateIdentityLink: string
  outroVideo: string
  reuseVideoInterview: boolean
  companyLogo: string
  _id: string
}

export type ImapPayload = {
  imap_domain: string
  imap_email: string
  imap_password: string
  imap_port: number
}

export type SmtpPayload = {
  smtp_domain: string
  smtp_email: string
  smtp_password: string
  smtp_port: number
}

export type RecruiterInfo = {
  id: string
  rsSubscriptionId: string
  rsSubscriptionAmt: number
  rsTaxAmt: number
  userType: 'Recruiter'
  Type: string
  rsSubscriptionPeriod: string
  Company: string
  rsIntervalType: string
  rsSubscriptionStatus: string
  Employees: string
  lastName: string
  rsEnabled: boolean
  firstName: string
  createdDate: string
  rsStartDate: string
  profilePic: string
  email: string
  recruiterRole: string
  recruiterDepartment: any[] // Array of departments (can be typed more specifically if needed)
  rsTaxPercentage: number
  companyLogo: string
  rsSubscriptionCount: number
  corporateInfo: CorporateInfo
  jaPlusSubscriptionCount: number
  jcProSubscriptionStatus: string
  jaPlusIntervalType: string
  jaPlusStartDate: string
  jcProSubscriptionPeriod: string
  jcProSubscriptionAmt: number
  jaPlusSubscriptionId: string
  jcProSubscriptionId: string
  jaPlusMaxRecruiter: number
  jaPlusSubscriptionPeriod: string
  jcProIntervalType: string
  jcProEnabled: boolean
  jcProMaxRecruiter: number
  jaPlusSubscriptionStatus: string
  jcProStartDate: string
  jaPlusEnabled: boolean
  jaPlusSubscriptionAmt: number
  rsMaxRecruiter: number
  jcProSubscriptionCount: number
  jcProTaxAmt: number
  jaPlusTaxAmt: number
  jaPlusTaxPercentage: number
  jcProTaxPercentage: number
}
