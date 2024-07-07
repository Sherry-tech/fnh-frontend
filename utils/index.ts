import { isNum, isStr } from '~/ts/types/typeguards'

/**
 * Capitalizes first and last name, returns 'Unknown User' if either is empty
 * @param firstName
 * @param lastName
 * @returns The formatted full name
 */
export const formatFullName = (firstName: string, lastName: string) => {
  if (!firstName.length || !lastName.length) {
    return 'Unknown User'
  }
  return `${firstName.charAt(0).toUpperCase() + firstName.slice(1)} ${lastName.charAt(0).toUpperCase() + lastName.slice(1)}`
}

/**
 * Converts camelCase to sentence case, ensuring only the first letter of the string is capitalized.
 * @param str The camelCase string to convert
 * @returns The formatted string
 */
export const camelCaseToSentenceCase = (str: string) => {
  return str
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^./, s => s.toUpperCase())
}

/**
 * Converts a date string to ISO standard format (yyyy/mm/dd)
 * @param dateInput The date/date-string to convert
 * @returns The formatted string
 */
export const formatDateToISOstring = (dateInput?: string | Date) => {
  if (!dateInput) return ''
  const date = isStr(dateInput) ? new Date(dateInput) : dateInput
  if (isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0') // Months are 0-indexed
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}/${month}/${day}`
}

/**
 * Formats a time range, e.g. '01/2020 - Present'
 * @param fromMonth The month the experience started
 * @param fromYear The year the experience started
 * @param toMonth The month the experience ended
 * @param toYear The year the experience ended
 * @returns The formatted time range
 */
export const formatTimeRange = (fromMonth: string, fromYear: string, toMonth: string, toYear: string) => {
  let to = 'Present'
  if (isNum(+toMonth) && +toMonth > 0 && isNum(+toYear) && +toYear > 0) {
    to = `${toMonth}/${toYear}`
  }
  return `${fromMonth}/${fromYear} - ${to}`
}


export function findValidImageURL(urls: string[]) {
  const imagePattern = /\.(jpg|jpeg|png|gif|webp)$/i
  for (const url of urls) {
    if (imagePattern.test(url)) {
      return url
    }
  }
  return null
}
