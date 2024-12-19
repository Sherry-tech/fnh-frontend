import type { ApiDate, ID } from './general.types'

export type Closeup = {
  closeUpExpired:            boolean;
  metruVideoSkillsPage:      number;
  evaluatedLanguage:         string;
  candidateEmail:            string;
  candidateVideoSkills:      string;
  metruAccessible:           boolean;
  createdBy:                 string;
  createdAt:                 Date;
  coverLetterText:           string;
  upgradeDone:               boolean;
  evaluatedField:            string;
  metruVideoSkills:          string;
  cvText:                    string;
  skilltext:                 string;
  upgradeCount:              number;
  candidatePDF:              string;
  candidateVideoCoverLetter: string;
  _id:                       string;
  metruVideoCoverLetter:     string;
  PurchaseRenewDate:         Date;
  candidateVideoCV:          string;
  expiryNotyficationCount:   number;
  candidateAccessible:       boolean;
  updatedBy:                 string;
  metruVideoCoverLetterPage: number;
  metruVideoCVPage:          number;
  evaluatedResult:           unknown[];
  evaluatedCount:            number;
  updatedAt:                 Date;
  metruPDF:                  string;
  metruVideoCV:              string;
}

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

export type CloseupProduct = {
  canBeDisabled: boolean
  name: string
  price: number
  closeupenrolltype: string
  description: string
  features: {
    title: string
    list: string[]
  }
  imgUrl: string
  iconUrl: string
  imgPosition: string
}
export type Paypaltransaction = {
  amount: {
    total: number
    currency: string
    details: {
      subtotal: number
      tax: number
    }
  }
  description: string
  custom: string
  invoice_number: string
  soft_descriptor: string
  item_list: {
    items: [
      {
        name: string
        sku: number
        description: string
        price: number
        currency: string
        quantity: number
      },
    ]
  }
  related_resources: any[]
}

export type PaypalResource = {
  id: string
  intent: string
  state: string
  payer: {
    payment_method: string
  }
  transactions: Paypaltransaction[]
  note_to_payer: string
  create_time: string
  links: [
    {
      href: string
      rel: string
      method: string
    },
    {
      href: string
      rel: string
      method: string
    },
    {
      href: string
      rel: string
      method: string
    },
  ]
}

export type BillingInfo = {
  firstName: string
  lastName: string
  email: string
  address: string
  city: string
  country: string
  zip: string
}

export type CartInfo = {
  subTotal: string
  total: string
  vatAmount: string
  discountAmount: string
  vouchercode: string
  closeupenrolltype: string
  totalBeforeDiscount: string
}
