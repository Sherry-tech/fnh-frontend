import dayjs from 'dayjs'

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
