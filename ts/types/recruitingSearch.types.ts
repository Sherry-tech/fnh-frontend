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

export type RSPlansObj = Record<Plan, RSPlan>
