import dayjs from 'dayjs'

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
  const date = dayjs(dateInput)
  if (!date.isValid()) return ''
  return date.format('YYYY/MM/DD')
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
  const from = dayjs(`${fromYear}-${fromMonth}-01`).format('YYYY/MM')
  let to = 'Present'
  const dayjsStr = `${toYear}-${toMonth}-01`
  if (dayjs(dayjsStr).isValid() && +toMonth > 0 && +toYear > 0) {
    to = dayjs(dayjsStr).format('YYYY/MM')
  }
  return `${from} - ${to}`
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
