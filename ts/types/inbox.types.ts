export interface ChatUser {
  userFirstName: string
  userLastName: string
  userEmail: string
  userProfilePic: string
  companyName: string
  // Some entries in your JSON have an extra 'FirstName' key
  FirstName?: string
}

export interface MongoDate {
  $date: string
}

export interface RoomId {
  toEmail: ChatUser[]
}

export interface ChatRoom {
  _id: RoomId
  lastDateTime: MongoDate
  roomMembers: string[]
  firstSub: string
}

export interface ChatListContainer {
  room: ChatRoom[]
  // Assuming 'unseen' would contain IDs or Message objects,
  // currently typed as any[] since it's empty in your sample.
  unseen: any[]
}

export interface MongoId {
  $oid: string
}

export interface MongoDate {
  $date: string
}

export interface ChatUser {
  userFirstName: string
  userLastName: string
  userEmail: string
  userProfilePic: string
  companyName: string
}

export interface SeenBy {
  userEmail: string
}

export interface ChatMessage {
  _id: MongoId
  message: string
  fromEmail: string
  toEmail: ChatUser[]
  seenBy: SeenBy[]
  clientDate: MongoDate
  serverDateTime: MongoDate
  attachment: boolean
  // S3 link of the attached file; only on attachment messages ('' when the uploaded file was empty)
  attachLink?: string
  seeMe: string[]
  // Optional field found in some history entries
  msgSubject?: string
}

// The API returns an array of these messages
export type ChatHistoryResponse = ChatMessage[]

// POST /v2/inbox/chatattachment
export interface ChatAttachmentResponse {
  recev: string[]
  message: string // original file name
  chatId: string
  username: string
  attachmentLink: string
  attachBool: boolean
  msg: boolean
}

// The API returns an array containing this object: ChatListResponse[]
export type ChatListResponse = ChatListContainer[]

export interface CandidateDetail {
  cTelephone: string
  cProfilePic: string
  userLastName: string
  cProfileView: number
  numberOfInterviewDone: number
  rsLikes: number
  dataStoredIndefinite: boolean
  cProfileVideoView: number
  closeUpConnected: boolean
  closeUpEnrollType: string
  careerStage: string
  userFirstName: string
  interHigestGraduation: string
  cProfileVideo: string
  payMethodCloseUP: string
  candidateDOB: string
  interCourseofStudies: string
  mergeStatus: string
  closeUpView: number
  universityName: string
  cAddress: string
  candidateNationality: string
  reuseVideoInterview: boolean
  profession: string
  corporateIdentityCandidate: boolean
  skillsIndex: string[]
  educationType: string
  companyId: string
  preferdTypeOfHiring: string
  recruiterEdit: boolean
  company: string
  profileSharing: boolean
  closeUP: boolean
  mergeProfileVideo: string
}

export interface CandidateListItem {
  Candidate: {
    lastName: string
    email: string
    defaultLanguage: string // e.g., 'de'
    firstName: string
    isAuthProvider: boolean
    canInfo: CandidateDetail[] | []
  }
}

export interface MongoId {
  $oid: string
}

export interface RecruiterDetail {
  profilePic: string
  recMajorContact: boolean
  companyId: MongoId
  recContact: string // Combined name "Matthias Schering"
  candidateListApi: boolean
  recDesignation: string
  recruiterEmail: string
  recPublish: boolean
  recruiterDepartment: string[] // Typed as string array based on name
  recruiterRole: string
  compId: string // Plain string version of the company ID
}

export interface RecruiterListItem {
  _id: MongoId
  firstName: string
  lastName: string
  recInfo: RecruiterDetail[] | []
}
