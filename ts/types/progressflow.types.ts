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
