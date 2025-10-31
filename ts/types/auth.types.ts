import type { UserType } from './general.types'

export type LoginCredentials = {
  username: string
  password: string
  skipValidation: boolean
}

export type LoginResponse = { verification_token: string; userType: UserType }

export type ForgotPasswordCredentials = {
  email: string
}

export type EmailPayload = {
  name: string
  email: string
  message: string
  telephone?: string
}

export type ResetPasswordPayload = {
  newPassword: string
  previousPassword: string
}

export type SettingsPayload = {
  emailMessage: boolean
  metruTerms: boolean
  candidateNotesRating?: boolean
  candidateApplication?: boolean
}

export type updateNamePayload = {
  firstName: string
  lastName: string
}

export type NewPasswordCredentials = {
  password: string
}

export type BasePayload = {
  firstName: string
  lastName: string
  email: string
  password: string
}

export type CandidatePayload = BasePayload & {
  userType: 'Candidate'
  companyId?: string // Only used for CI candidate registration
  dataStoredIndefinite?: boolean
}

export type InviteRegisterPayload = BasePayload & {
  compid: string
}

export type RecruiterPayload = BasePayload & {
  userType: 'Recruiter'
  compName: string
  compType: string
  numberofEmployees: string
}

export type RegistrationReponse = {
  id: string
  email: string
  emailActivation: boolean
  defaultLanguage: string
  userType: string
  lastName: string
  isAuthProvider: boolean
  createdDate: string
  firstName: string
}

export type SettingsResponse = [
  { metruTerms: boolean },
  { emailMessage: boolean },
  { candidateApplication: boolean },
  { candidateNotesApplication: boolean },
]

export type ActivationLinkPayload = { email: string }

type RecInfo = {
  recPublish: boolean
  candidateListApi: boolean
  compId: string
  recruiterEmail: string
  recruiterRole: string
  recDesignation: string
  profilePic: string
  recContact: string
  companyId: {
    $oid: string
  }
  recruiterDepartment: any[]
}

export type InviteList = {
  _id: {
    $oid: string
  }
  recruiterDepartment: string[]
  active: boolean
  firstName: string
  recruiterEmail: string
  emailId: string
  compId: {
    $oid: string
  }
  lastName: string
}

export type RecObject = {
  firstName: string
  isAuthProvider: boolean
  defaultLanguage: string
  lastName: string
  _id: {
    $oid: string
  }
  recInfo: RecInfo[]
}

export type RecArray = RecObject[]

export type ProspectPayload = {
  firstName: string
  lastName: string
  visitorEmail: string
  interestedInDemo: boolean
  compid: string
}
