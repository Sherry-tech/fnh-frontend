import type { ApiDate, ID } from './general.types'

export type BusinessProfile = {
  BPInside: BPInside[]
  BpTeams: BpTeam[]
  _id: ID
  published: boolean
  updatedBy: string
  companyId: string
  createdDate: ApiDate
  BPBenefits: SelectedBenefit[]
  BPKpi: Kpi[]
  BPSocial: BPSocial[]
  aboutUs: string
  banner: string
  slogun: string
  createdBy: string
  updatedDate: ApiDate
}

export type BpTeam = {
  lastName: string
  firstName: string
  _id: ID
  defaultLanguage: string
  isAuthProvider: boolean
  recInfo: RecInfo[]
}

export type RecInfo = {
  companyId: ID
  recruiterRole: string
  recruiterDepartment: unknown[]
  compId: string
  profilePic: string
  candidateListApi: boolean
  recruiterEmail: string
  recMajorContact: boolean
  recPublish: boolean
}

export type Kpi = {
  kpiCycle: string
  companyId?: string
  kpiUse: boolean
  kpiName: string
  slNo: number
  published: boolean
  updatedDate?: ApiDate
  _id?: ID
  kpiValue: string
  updatedBy?: string
}

export type Benefit = {
  benLink: string
  _id: ID
  benName: string
  slNo: number
}

export type BPSocial = {
  socialType: string
  companyId: string
  published: boolean
  slNo: number
  updatedDate: ApiDate
  _id: ID
  socialLink: string
  updatedBy: string
}

export type BPInside = {
  _id: ID
  companyId: string
  slNo: number
  published: boolean
  updatedBy: string
  updatedDate: ApiDate
  filePath: string
}

export type SelectedBenefit = {
  companyId: string
  published: boolean
  slNo: number
  copyFilePath: string
  benefitType: string
  filePath: string
  copyBenName: string
  _id: ID
  updatedBy: string
  updatedDate: {
    $date: string
  }
}

export type CreateBenefitPayload = {
  published: boolean
  copyFilePath: string
  slNo: number
  benefitType: string
  copyBenName: string
}

export type UpdateBenefitPayload = {
  benefitId: string
  copyFilePath: string
  copyBenName: string
  deleteFile?: boolean
  published: boolean
}

export type UpdateTeamPayload = {
  recruiterEmail: string
  recDesignation: string
  recContact: string
  recPublish: boolean
}

export type CreateKpiPayload = {
  kpiName: string
  kpiValue: string
  slNo: number
  kpiCycle: string
  kpiUse: boolean
  published: boolean
}

export type UpdateKpiPayload = {
  slNo: number
  updatedBy?: string | undefined
  companyId?: string | undefined
  kpiUse: boolean
  _id: ID
  published: boolean
  updatedDate: ApiDate
  kpiCycle: string
  kpiValue: string
  kpiName: string
  kpiId: string
}

export type CreateSocialPayload = {
  socialId: string
  slNo: number
  socialType: string
  socialLink: string
  published: boolean
}

/**
 * Interface representing the complete structure of the Business Profile JSON data.
 */
export interface BusinessProfilePublic {
  BPKpi: BPKpiItem[]
  BPTeams: BPTeamsItem[]
  BPBenefits: BPBenefitsItem[]
  companyInfo: CompanyInfoItem[]
  BPSocial: BPSocialItem[]
  BPInside: BPInsideItem[]
  aboutUs?: string
  banner?: string // URL to the banner image
  slogun?: string
  published: boolean
  companyId: string
}

/**
 * Interface for the common fields used in MongoDB ObjectIDs and Dates.
 */
interface MongoId {
  $oid: string
}

interface MongoDate {
  $date: string // ISO 8601 date string
}

/**
 * Interface for items in the BPKpi array (Key Performance Indicators).
 */
interface BPKpiItem {
  kpiCycle: 'annually' | 'quaterly' | string
  updatedDate: MongoDate
  kpiName: string
  _id: MongoId
  published: boolean
  updatedBy: string
  kpiUse: boolean
  kpiValue: string
  companyId: string
  slNo: number
}

/**
 * Interface for the nested recruiter information within BPTeams.
 */
interface Rec_Info {
  recruiterDepartment: any[] // Assuming an array, type is unknown
  recMajorContact: boolean
  candidateListApi: boolean
  recruiterRole: string
  recruiterEmail: string
  profilePic: string // URL to the profile picture
  recDesignation: string
  compId: string
  recContact: string
  recPublish: boolean
}

/**
 * Interface for items in the BPTeams array (Recruiting Teams/Users).
 */
export interface BPTeamsItem {
  isAuthProvider: boolean
  defaultLanguage: string
  recInfo: Rec_Info[]
  _id: MongoId
  firstName: string
  lastName: string
}

/**
 * Interface for items in the BPBenefits array.
 */
interface BPBenefitsItem {
  updatedDate: MongoDate
  benefitType: 'standard' | 'top'
  _id: MongoId
  copyFilePath: string // URL to the benefit icon
  copyBenName: string // Name of the benefit
  published: boolean
  updatedBy: string
  companyId: string
  slNo: number
}

/**
 * Interface for items in the companyInfo array.
 */
interface CompanyInfoItem {
  _id: MongoId
  compName: string
  companyLogo: string // URL to the company logo
}

/**
 * Interface for items in the BPSocial array (Social Media Links).
 */
interface BPSocialItem {
  updatedDate: MongoDate
  _id: MongoId
  published: boolean
  updatedBy: string
  socialLink: string // URL to the social media profile
  companyId: string
  slNo: number
  socialType: string // e.g., "Facebook", "YouTube", "Instagram"
}

/**
 * Interface for items in the BPInside array (Inside look media/gallery).
 */
interface BPInsideItem {
  updatedDate: MongoDate
  _id: MongoId
  published: boolean
  updatedBy: string
  companyId: string
  slNo: number
  filePath: string // URL to the image or video file
}
