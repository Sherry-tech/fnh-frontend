import type { RouteLocationRaw } from 'vue-router'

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

export type GenericObject = Record<string, any>

export type UserType = 'Candidate' | 'Recruiter' | ''

export type GenericObject = Record<string, any>

export type DefaultLanguage = 'en' | 'de' | 'es'

export type MergeStatus = '' | 'processing' | 'done'

export type ProgressFlowUpdateAction = 'Initialized' | 'Status Update' | 'Deleted' | 'Uploaded' | null

export type ApiDeleteResponse = 'Deleted'

export type PageState = 'loading' | 'error' | 'ready'

export type BaseRouterTab = { to: RouteLocationRaw; text: string }

export type SelectValue = { label: string; value: string | number }

export type ConfirmOptions = {
  type?: 'confirm' | 'warning' | 'info'
  acceptOnly?: boolean
  title?: string
  acceptBtnLabel?: string
  rejectBtnLabel?: string
  message?: string
  buttons?: { label: string; severity: 'primary' | 'secondary' | 'danger'; responseType: string }[]
}

export type ConfirmResponse<T extends string = string> = {
  accepted?: boolean
  rejected?: boolean
} & Record<T, string>

export type UseConfirm = {
  confirm: (option?: ConfirmOptions) => Promise<ConfirmResponse>
}

export type CompatibleBrowserList = {
  name: string
  downloadLink: string
  img: string
  supportedVersion: number
}[]

export type Platforms = {
  Windows: CompatibleBrowserList
  macOS: CompatibleBrowserList
  Linux: CompatibleBrowserList
  Android: CompatibleBrowserList
  iOS: CompatibleBrowserList
}
