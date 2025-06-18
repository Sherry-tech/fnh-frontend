import type { Jobcode } from './jobcode.types'

export type JobAd = {
  salaryType: string
  uploadedVideoLink: string
  careerStage: string
  taskDescription: string
  otherVideoURL: string
  thumbNailLink: string
  expiredDate: {
    $date: string
  }
  position: string
  candidate_count: number
  createdBy: string
  tags: any[]
  linkCompanyProfileVideo: boolean
  activ: boolean
  website: string
  publishDate: {
    $date: string
  }
  presentYourCompany: string
  employmentType: string
  companyName: string
  jobLocation: string
  bookingId: number
  businessInfoToCandidate: string
  jobAdDepartment: any[]
  salary: string
  companyId: {
    $oid: string
  }
  recruitersList: {
    recFirstName: string
    recLastName: string
    recruiterProfilePic: string
    recruiterEmail: string
    recruiterRole: string
  }[]
  expired: boolean
  jobReelLink: string
  jobTitle: string
  updatedDate: {
    $date: string
  }
  graduationType: string
  employeeBenefits: string
  createdDate: {
    $date: string
  }
  _id: {
    $oid: string
  }
  internalReference: string
  archived: boolean
  appliedCandidateEmail: string[]
  previewImages: string[]
  isDelete: boolean
  requiredQualification: string
  jobAdViewCount: number
  markedCandidateEmail: string[]
  businessType: string[]
  updatedBy: string
  fieldOfActivity: string[]
}

export type Product = {
  applicantLimit: number
  bookingDate: {
    $date: string // ISO 8601 string for date, typical for MongoDB
  }
  JobAd: JobAd[]
  JobCode: Jobcode[]
  productType: string
  categoryNo: number
  createdBy: string
  isPrecire: boolean
  companyName: string
  connectedProductBookingId: number
  bookingId: number
  runTime: number // Note: 'runTime' for this object, 'runtime' for JobCode
  companyId: {
    $oid: string // MongoDB ObjectId as a string
  }
  paidBool: boolean
  expired: boolean
  jobReelLink: string
  jobReelTag: boolean
  categorySerial: number
  createdDate: {
    $date: string
  }
  isConnectedProduct: boolean
  _id: {
    $oid: string // MongoDB ObjectId as a string
  }
  jobReelCreated: boolean
  isActive: boolean
  archived: boolean
  isDelete: boolean // Note: Typo, often 'isDeleted'
  mainProduct: string
  [key: string]: any
}
