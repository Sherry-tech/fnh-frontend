export type PFlist = {
  updatedDate: {
    $date: string
  }
  companyId: string
  _id: {
    $oid: string
  }
  updatedBy: string
  pfSLNo: number
  pfTitle: string
  pfId: string
  createdBy: string
  createdDate: {
    $date: string
  }
}[]

export type reorderPayload = {
  pfId_1: string
  pfSLNo_1: number
  pfId_2: string
  pfSLNo_2: number
}

export type updatePayload = {
  pfTitle: string
  isDelete?: boolean
  pfId: string
  pfSLNo: number
}

export interface getNewStatusCandidatePayload {
  count: number
  page?: number
  textSearch?: string
}

export interface markSeenPayload {
  pfId: string
  candidateEmail: string
}

export interface sendFilesPayload {
  pfId: string[]
  candidateEmail: string
  emailToFroward: string
  customEmail: boolean
  customSubject: 'Beschleunigtes Fachkräfteverfahren'
  customBody: string
}

export interface updateStatusPayload {
  pfId: string
  candidateEmail: string
  pfStatus: string
}

export interface deleteDocPayload {
  pfId: string
  candidateEmail: string
}

export interface DateValue {
  $date: string
}

export interface FileDetail {
  newFlag: boolean
  createdDate: DateValue
  filePath: string
  pfStatus: string
  updatedDate: DateValue
  createdBy: string
  pfTitle: string
  updateAction: string
  pfId: string
  updatedBy: string
  pfSLNo: number
}

export interface Candidate {
  firstName: string
  candidateEmail: string
  candidateId: string
  newFlag: boolean
  updatedDate: DateValue
  fileDetails: FileDetail[]
  companyId: string
  lastName: string
  _id: {
    $oid: string
  }
}

export interface SearchResult {
  SearchedResult: Candidate[]
  TotalCount: { count: number }[]
}
