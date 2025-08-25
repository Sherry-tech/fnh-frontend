import type { Company } from './company.types'
import type { ApiDate, ID } from './general.types'

/**
 * Response type for API endpoint:
 * V1: "https://mdevstage.de/v2/jobad/search/app?count=count&page=page&candidateEmail=candidateEmail"
 */
export type OpenJobsResponse = {
  SearchResult: SearchResult[]
  Marked: AppliedJob[]
  ApplicationType: ApplicationType
  Count: Count[]
  Applied: AppliedJob[]
}

export type OpenJobsPayload = {
  count: number
  page: number
  textSearch?: string | null
  jobLocation?: string
  jobTitle?: string
  companyName?: string
  careerStage?: string
  businessType?: string
  graduation?: string
  position?: string
  employmentType?: string
  candidateEmail?: string | null
}

export type AppliedJob = {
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

export enum JobTabs {
  JOBS = 'jobs',
  BOOKMARKS = 'bookmarks',
  APPLICATIONS = 'applications',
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

export type JobAdDetail = {
  ActiveJobs: {
    _id: {
      activ: boolean
    }
    count: number
  }[]
  JobAd: {
    businessType: string[]
    employeeBenefits: string
    jobAdDepartment: string[]
    graduationType: string
    isDelete: boolean
    JobReel: {
      createdDate: {
        $date: string
      }
      _id: {
        $oid: string
      }
      companyId: {
        $oid: string
      }
      jobReelTitle: string
      createdBy: string
      bookingId: number
      jobReelPath: string
    }[]
    jobCode?: {
      precirePriority: string[]
      completeIL: boolean
      updated_at: {
        $date: string
      }
      _id: {
        $oid: string
      }
      candidate_count: number
      enableTranscription: boolean
      uploadIL: boolean
      webexRooms: {
        roomId: string
        roomTitle: string
      }
      requestAttemptManual: boolean
      precireRecommended: any[]
      runtime: number
      jobCodeDepartment: any[]
      created_at: {
        $date: string
      }
      onBoardingVideoLink: string
      onBoardingTitle: string
      createdBy: string
      updatedBy: string
      jobcode_title: string
      onBoardingDescription: string
      activ: boolean
      dynamicLink: string
      continueIL: boolean
      uploadInterview: boolean
      publishDate: {
        $date: string
      }
      companyId: {
        $oid: string
      }
      selectedLanguage: string
      proType: string
      mergingOption: string
      dynamicText: string
      qr_code: string
      allowAttempts: number
      isDelete: boolean
      expired: boolean
      requestAttemptQty: number
      archived: boolean
      expiredDate: {
        $date: string
      }
      qr_count: number
    }[]
    appliedCandidateEmail: string[]
    bookingId: number
    companyId: {
      $oid: string
    }
    presentYourCompany: string
    position: string
    previewImages: string[]
    jobAdViewCount: number
    _id: {
      $oid: string
    }
    jobTitle: string
    salary: string
    otherVideoURL: string
    updatedDate: {
      $date: string
    }
    expired: boolean
    publishDate: {
      $date: string
    }
    Booking: {
      isConnectedProduct: boolean
      jobReelTag: boolean
      connectedProductBookingId: number
      jobReelLink: string
      companyName: string
      companyId: {
        $oid: string
      }
      productType: string
      archived: boolean
      categoryNo: number
      isPrecire: boolean
      runTime: number
      mainProduct: string
      paidBool: boolean
      bookingDate: {
        $date: string
      }
      categorySerial: number
      jobReelCreated: boolean
      applicantLimit: number
      expired: boolean
      createdBy: string
      createdDate: {
        $date: string
      }
      isActive: boolean
      isDelete: boolean
    }[]
    internalReference: string
    requiredQualification: string
    thumbNailLink: string
    jobReelLink: string
    website: string
    activ: boolean
    companyName: string
    archived: boolean
    tags: string[]
    candidate_count: number
    fieldOfActivity: string[]
    jobLocation: string
    careerStage: string
    businessInfoToCandidate: string
    recruitersList: {
      recFirstName: string
      recruiterProfilePic: string
      recruiterRole: string
      recruiterEmail: string
      recLastName: string
    }[]
    markedCandidateEmail: string[]
    expiredDate: {
      $date: string
    }
    uploadedVideoLink: string
    companyProfile: {
      companyHeadquater: string
      compName: string
      companyDepartment: string[]
      outroVideo: string
      compType: string
      progressFlowEnabled: boolean
      companyId: string
      corporateIdentityStyleDetails: {
        secondaryColor1: string
        fontStyle: string
        secondaryColor3: string
        primaryColor1: string
        fontUrl: string
        primaryColor2: string
        primaryColor3: string
        secondaryColor2: string
      }[]
      dossierEnabledDate: {
        $date: string
      }
      enableShowRoom: boolean
      companyThumbnail: string
      companyImageGallery: string[]
      companyWebsite: string
      companyUploadedVideo: string
      videoInterviewDownload: boolean
      companyPreviewImage: string
      companyTelephone: string
      dossierEnabled: boolean
      hrAgency: string
      companyFoundingDate: {
        $date: string
      }
      reuseVideoInterview: boolean
      numberofEmployees: string
      companyLocations: string[]
      webexIntgreation: boolean
      companyLogo: string
      corporateIdentityStyle: boolean
      prescreeIntegration: boolean
      corporateIdentityLink: string
      openerVideo: string
      candidateEdit: boolean
      bookingEnabled: boolean
      showRoomBusinessTerms: string
      companyPrivacy: string
      companyImprints: string
      dossierValidityDays: number
      companyCloseUp: boolean
      showRoomPrivacyTerms: string
      companyEmbedVideo: string
      createdDate: {
        $date: string
      }
      isActive: boolean
      companyTermsCondition: string
    }[]
    salaryType: string
    employmentType: string
    createdBy: string
    Jobcode: {
      onBoardingTitle: string
      requestAttemptQty: number
      created_at: {
        $date: string
      }
      runtime: number
      companyId: {
        $oid: string
      }
      allowAttempts: number
      uploadInterview: boolean
      _id: {
        $oid: string
      }
      continueIL: boolean
      updated_at: {
        $date: string
      }
      precireRecommended: string[]
      qr_code: string
      jobcode_title: string
      proType: string
      qr_count: number
      expired: boolean
      precirePriority: string[]
      publishDate: {
        $date: string
      }
      enableTranscription: boolean
      mergingOption: string
      requestAttemptManual: boolean
      completeIL: boolean
      uploadIL: boolean
      jobCodeDepartment: string[]
      webexRooms: {
        roomId: string
        roomTitle: string
      }
      activ: boolean
      dynamicLink: string
      archived: boolean
      candidate_count: number
      onBoardingVideoLink: string
      onBoardingDescription: string
      selectedLanguage: string
      expiredDate: {
        $date: string
      }
      createdBy: string
      dynamicText: string
      updatedBy: string
      isDelete: boolean
    }[]
    createdDate: {
      $date: string
    }
    updatedBy: string
    linkCompanyProfileVideo: boolean
    taskDescription: string
  }[]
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
