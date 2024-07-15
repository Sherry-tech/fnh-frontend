import type { RoutePathSchema } from "@typed-router"

export type Industrylist = {
  industryEN?: string
  industryGB?: string
}

export type ApiDate = {
  /**
   * ISO date string. Example: "2024-06-26T13:39:18.542Z"
   */
  $date: string
}

export type ID = {
  $oid: string
}

export type UserType = 'Candidate' | 'Recruiter' | ''

export type DefaultLanguage = 'en' | 'de' | 'es'

export type MergeStatus = '' | 'processing' | 'done'

export type ProgressFlowUpdateAction = 'Initialized' | 'Status Update' | 'Deleted' | 'Uploaded' | null

export type ApiDeleteResponse = 'Deleted'

export type PageState = 'loading' | 'error' | 'ready'

export type BaseRouterTab = { to: RoutePathSchema; text: string }
