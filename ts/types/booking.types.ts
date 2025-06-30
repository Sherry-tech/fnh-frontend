export type CreateProductPayload = {
  productName: string
  runTime: number
  applicantLimit: number
  companyId: string
  productType: string
  quantity: number
  isPrecire: boolean
  jobReelTag: boolean
  isConnectedProduct: boolean
  categoryNo?: number
}

export type Category = {
  updatedDate: {
    $date: string
  }
  _id: {
    $oid: string
  }
  createdDate: {
    $date: string
  }
  isDelete: boolean
  categoryNo: number
  createdBy: string
  companyId:
    | {
        $oid: string
      }
    | string
  updatedBy: string
  categoryName: string
}
