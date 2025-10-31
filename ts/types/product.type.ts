export type Plan = {
  totalCycles: number
  intervalType: string
  planId: string
  productId: string
  tenureType: string
  _id: {
    $oid: string
  }
  taxAmt: number
  productName: string
  sequence: number
  maxRecruiter: number
  voucherNo: string
  taxPercentage: number
  noTrial: boolean
  productDescription: string
  price: number
  getPlan: string
  activePlan: boolean
}
