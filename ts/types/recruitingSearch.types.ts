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

type CandidateProfile = {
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
