import type { RouteLocationRaw } from 'vue-router'

export type RSCard = {
  to: RouteLocationRaw
  backgroundUrl: string
  heading: string
  description: string
  largeImg?: boolean
  reversed?: boolean
  imgRT?: boolean
  imgCenter?: boolean
}

export type SearchResponse = {
  TotalCount: TotalCount[]
  ProfileVideoCount: ProfileVideoCount[]
  SearchedResult: CandidateProfile[]
}

type TotalCount = {
  count: number
  _id: {
    count: null
  }
}

type ProfileVideoCount = {
  count: number
  _id: {
    count: null
  }
}

export type FavoriteListResponse = {
  _id: {
    $oid: string
  }
  compId: string
  candidateEmail: string
  recruiterEmail: string
  Candidate: {
    cProfilePic: string
    cAddress: string
    recruiterEdit: boolean
    closeUpView: number
    preferdTypeOfHiring: string
    userLastName: string
    closeUP: boolean
    mergeStatus: string
    interHigestGraduation: string
    educationType: string
    candidateNationality: string
    universityName: string
    mergeProfileVideo: string
    closeUpEnrollType: string
    candidateDOB: string
    company: string
    corporateIdentityCandidate: boolean
    closeUpConnected: boolean
    profileSharing: boolean
    payMethodCloseUP: string
    cProfileVideo: string
    cTelephone: string
    rsLikes: number
    interCourseofStudies: string
    careerStage: string
    profession: string
    numberOfInterviewDone: number
    _id: {
      $oid: string
    }
    cProfileView: number
    userFirstName: string
    cProfileVideoView: number
    dataStoredIndefinite: boolean
    reuseVideoInterview: boolean
    skillsIndex: any[]
    companyId: string
  }[]
  updatedDate: {
    $date: string
  }
  candidateId: CandidateId[]
}

export type CandidateProfile = {
  cAddress: string
  cTelephone: string
  interHigestGraduation: string
  cProfileVideo: string
  userLastName: string
  preferdTypeOfHiring: string
  universityName: string
  candidateDOB: string
  candidateNationality: string
  skillsIndex: string[]
  closeUpEnrollType: string
  cProfileVideoView: number
  userEmail: string
  closeUpConnected: boolean
  userFirstName: string
  _id: {
    $oid: string
  }
  closeUpView: number
  profession: string
  rsLikes: number
  cProfilePic: string
  interCourseofStudies: string
  company: string
  careerStage: string
  cProfileView: number
  candidateId: CandidateId[]
}

type CandidateId = {
  firstName: string
  lastName: string
  _id: {
    $oid: string
  }
}

export enum Plan {
  MONTHLY = 'monthly',
  ANNUAl = 'annual',
}

export type RSPlan = {
  headline: string
  description: string
  description2: string
  description3: string
  price: number
  intervalType: string
}

export type SubscriptionDetail = {
  status: string // e.g., "ACTIVE"
  status_update_time: string // ISO 8601 timestamp
  id: string // Subscription ID
  plan_id: string // Plan ID
  start_time: string // ISO 8601 timestamp
  quantity: string // Quantity as a string
  shipping_amount: {
    currency_code: string // Currency code (e.g., "EUR")
    value: string // Value as a string
  }
  subscriber: {
    email_address: string // Subscriber email
    payer_id: string // Payer ID
    name: {
      given_name: string // First name
      surname: string // Last name
    }
    shipping_address: {
      address: {
        address_line_1: string // Address line
        admin_area_2: string // City
        admin_area_1: string // State/Region
        postal_code: string // Postal code
        country_code: string // Country code
      }
    }
  }
  billing_info: {
    outstanding_balance: {
      currency_code: string // Currency code
      value: string // Value as a string
    }
    cycle_executions: {
      tenure_type: string // Type of tenure (e.g., "TRIAL", "REGULAR")
      sequence: number // Sequence number
      cycles_completed: number // Completed cycles
      cycles_remaining: number // Remaining cycles
      total_cycles: number // Total cycles
      current_pricing_scheme_version?: number // Optional, version of the pricing scheme
    }[]
    last_payment?: {
      amount: {
        currency_code: string // Currency code
        value: string // Value as a string
      }
      time: string // ISO 8601 timestamp
    }
    next_billing_time?: string // ISO 8601 timestamp
    failed_payments_count: number // Count of failed payments
  }
  create_time: string // ISO 8601 timestamp
  update_time: string // ISO 8601 timestamp
  plan_overridden: boolean // Whether the plan was overridden
  links: {
    href: string // URL of the link
    rel: string // Relationship type (e.g., "cancel", "edit")
    method: string // HTTP method (e.g., "POST", "PATCH", "GET")
  }[]
}

export type RSPlansObj = Record<Plan, RSPlan>
