export type ShowroomPayload = {
  showroomTitle: string
  targetFirstName: string
  targetLastName: string
  targetCompanyName: string
  targetEmail: string
  linkTypePublic: boolean
  name: boolean
  email: boolean
  phoneNumber: boolean
  videoInterview: boolean
  address: boolean
  graduation: boolean
  profileVideo: boolean
  skills: boolean
  practicalExperiences: boolean
  education: boolean
  certificates: boolean
  languages: boolean
  profileImage: boolean
  precire: boolean
  id: string // The MongoDB $oid value is flattened to a string here
  bookingId: number
  bookingIdList: number[]
  candidateEmailList: string[]
  companyId: string
  generatedLink: string
}

export type Showroom = {
  expired: boolean
  certificates: boolean
  requestDate: {
    $date: string // ISO 8601 Date String
  }
  languages: boolean
  targetLastName: string
  practicalExperiences: boolean
  targetEmail: string
  linkIdCan: string
  address: boolean
  genreatedLink: string
  bookingId: number
  viewCount: number
  requestedByClient: boolean
  showroomPrivacyConsent: boolean
  videoInterview: boolean
  candidateEmailList: string[]
  profileVideo: boolean
  skills: boolean
  education: boolean
  profileImage: boolean
  amountOfOpenings: number
  linkTypePublic: boolean
  jobCodeTitle: string
  showroomBusinessConsent: boolean
  createdDate: {
    $date: string // ISO 8601 Date String
  }
  name: boolean
  email: boolean
  validityDays: number
  graduation: boolean
  phoneNumber: boolean
  companyId: string
  consentDateTime: {
    $date: string // ISO 8601 Date String
  }
  targetCompanyName: string
  precire: boolean
  updatedDate: {
    $date: string // ISO 8601 Date String
  }
  _id: {
    $oid: string // MongoDB Object ID
  }
  booked: any[] // Empty array in the example, type is inferred as array of 'any' or specific if context allows
  showroomTitle: string
  targetFirstName: string
  recEmail: string
  updatedBy: string
  bookingIdList: number[]
  createdBy: string
}
