import type { ID } from './general.types'

export type MongoDate = { $date: string }

export type AdminUserResponse = {
  _id: ID
  firstName: string
  lastName: string
  email: string
  userType: string
  emailActivation: boolean
  isActive: boolean
  createdDate: MongoDate
  closeupData?: AdminCloseupData[]
  closeupPages?: Record<string, string>[]
}

export type AdminCloseupData = {
  candidateEmail: string
  candidatePDF: string
  candidateVideoCV: string
  candidateVideoCoverLetter: string
  candidateVideoSkills: string
  metruPDF: string
  metruVideoCV: string
  metruVideoCoverLetter: string
  metruVideoSkills: string
  metruAccessible: boolean
  candidateAccessible: boolean
  upgradeDone: boolean
  upgradeCount: number
  name?: string
  candidateId?: string
}

// Row shape used by the admin users table
export type AdminUserRow = {
  id: string
  name: string
  email: string
  userType: string
  activated: boolean
  isAccountActivated: boolean
  registrationDateTimestamp: number
  registrationDate: string
}

// Row shape used by the admin close-up candidates table
export type AdminCloseupCandidateRow = {
  candidateId: string
  name: string
  email: string
  candidatePDF: string
  candidateVideoCV: string
  candidateVideoCoverLetter: string
  candidateVideoSkills: string
  metruPDF: string
  metruCV: string
  metruCoverLetter: string
  metruSkills: string
  pages: Record<string, string> | undefined
  metruAccessible: boolean
  candidateAccessible: boolean
  readyToGrantAccess: boolean
  upgradeReq: boolean
}

export type AdminCompanyResponse = {
  _id: ID
  companyName: string
  companySize?: string
  companyType?: string
  isActive: boolean
  registrationDate: MongoDate
  numberOfactiveJobad: number
  numberOfinactiveJobad: number
  numberOfexpiredJobad: number
  numberOfactiveJobcode: number
  numberOfInactiveJobcode: number
  numberOfexpiredJobcode: number
  numberOfcreatedJobreel: number
}

export type AdminCompanyRow = {
  sr: number
  companyId: string
  companyName: string
  jobAds: string
  jobCodes: string
  jobVideos: number
  registrationDate: string
  activated: boolean
}

export type AdminCompanyInfo = {
  compName: string
  compType?: string
  numberofEmployees?: string
  corporateIdentityStyle?: boolean
  progressFlowEnabled?: boolean
  companyCloseUp?: boolean
  [key: string]: unknown
}

export type AdminCompanyUserRow = {
  id: string
  name: string
  email: string
  role: string
  activated: string
  registrationDate: string
}

export type AdminProductRow = {
  sr: number
  bookingId: string | number
  bookingDate: string
  productType: string
  runtime: number
  isActive: string
  leftRuntime?: number
  views?: number
  applicants?: number
}

export type AdminVoucherResponse = {
  voucherCode: string
  voucherAmount: string | number
  voucherPercentage: boolean
  numberOfUses: number
  alreadyUsed?: number
  runTime: number
  createdAt: MongoDate
}

export type AdminVoucherRow = {
  sr: number
  name: string
  amount: string | number
  uses: string
  runtime: string
}

export type CreateVoucherPayload = {
  voucherCode: string
  voucherAmount: string
  voucherPercentage: boolean
  runTime: string
  numberOfUses: string
}

export type AdminBookProductPayload = {
  productName: string
  runTime: number
  applicantLimit?: number
  companyId: string
  productType: string
  quantity?: number
  isPrecire: boolean
  jobReelTag: boolean
  isConnectedProduct: boolean
  dossierValidityDays?: number
  // CI companies group products by category; only sent for CI bookings (not dossier).
  categoryNo?: number
}

export type ActivateFeaturesPayload = {
  companyId: string
  corporateIdentityStyle?: boolean
  enableShowRoom?: boolean
  bookingEnabled?: boolean
  candidateEdit?: boolean
  reuseVideoInterview?: boolean
  progressFlowEnabled?: boolean
  companyCloseUp?: boolean
}

export type AdminApplicantRow = {
  id: number
  uniqId: string
  email: string
  firstName: string
  lastName: string
  profileVideo?: string
  appliedDate: string
  candidateVideo?: string
  uploadedVideos?: unknown[]
  profilePic?: string
  telephone?: string
  profession?: string
  careerStage?: string
  jobcodeId?: string
}
