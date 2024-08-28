import type { ApiDate, ID } from './general.types'

export type CloseupPages = {
  page2: string
  page5: string
  updatedBy: string
  page7: string
  createdAt: ApiDate
  _id: ID
  page4: string
  candidateEmail: string
  page6: string
  updatedAt: ApiDate
  createdBy: string
  page3: string
  page1: string
  page8: string
}

export type CloseupWatchTime = {
  _id: ID
  accessDateTime: string
  accessDuration: number
  accessTimeZone: string
  userAgent: string
  candidateEmail: string
  createdAt: ApiDate
}
