// --- Nested Interfaces ---

// 1. Interface for the MongoDB ObjectID structure
interface InterviewBookingId {
  $oid: string
}

// 2. Interface for the email history within a candidate
interface EmailSent {
  emailNumber: number
  emailDate: string
  resendDate: string
  resendNumber: number | null
}

// 3. Interface for a single candidate in the booking
interface Candidate {
  candidateEmail: string
  firstName: string
  lastName: string
  candidateNumber: number
  uniqueId: string
  uniqueLink: string
  accepted: boolean
  acceptedAt: string
  candidateCancelled: boolean
  recruiterCancelled: boolean
  interviewDone: boolean
  sentReminder: boolean

  emailSent: EmailSent[]
  requestAttemptList: any[] // Empty array in the sample, using 'any[]'

  emailTemplateType: string
  interviewDoneEmail: string
}

// 4. Interface for the main interview_booking object
interface InterviewBooking {
  _id: InterviewBookingId
  candidateList: Candidate[]
}

// --- Main Interface ---

// 5. Interface for a single item in the email list
export interface EmailItem {
  sender: string
  subject: string
  date: string
  message_id: string
  has_attachment: boolean
  status: string
  name?: string

  // Nested object type
  interview_booking: InterviewBooking
}

// 6. Final Type Definition for the entire API response
export type EmailListResponse = EmailItem[]

// 1. Interface for the attachment data
interface Attachment {
  filename: string
  content_type: string

  // The 'data' property contains the raw binary content as an array of bytes.
  // Each number must be in the range 0-255 (a standard byte).
  data: number[]
}

// 2. Interface for the overall email structure
export interface EmailResponse {
  sender: string
  subject: string
  date: string // Typically an ISO 8601 string
  message_id: string
  body: string // The email body content

  // An array of Attachment objects
  attachments: Attachment[]
}
