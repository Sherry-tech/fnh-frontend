import dayjs from 'dayjs'

/**
 * Converts a date string to ISO standard format (yyyy/mm/dd)
 * @param dateInput - The date/date-string to convert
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
 * @param fromMonth - The month the experience started
 * @param fromYear - The year the experience started
 * @param toMonth - The month the experience ended
 * @param toYear - The year the experience ended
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

/**
 * Calculates the difference between two dates and formats it as a string.
 * Handles special case where toMonth or toYear is '-1', representing today's date.
 * @param fromMonth - The starting month (1-12).
 * @param fromYear - The starting year.
 * @param toMonth - The ending month (1-12) or '-1' for current month.
 * @param toYear - The ending year or '-1' for current year.
 * @returns A string representing the total time, e.g., "2 years, 3 months".
 */
export const getActivityDuration = (fromMonth: string, fromYear: string, toMonth: string, toYear: string) => {
  // Use current date if toMonth or toYear is '-1'
  const endDate = toMonth === '-1' || toYear === '-1' ? dayjs() : dayjs(`${toYear}-${toMonth}-01`)
  const startDate = dayjs(`${fromYear}-${fromMonth}-01`)
  // Calculate the total months difference
  const monthsDiff = endDate.diff(startDate, 'month')
  const years = Math.floor(monthsDiff / 12)
  const months = monthsDiff % 12
  // Format the result string
  let result = ''
  if (years > 0) {
    result += `${years} year${years > 1 ? 's' : ''}`
  }
  if (months > 0) {
    if (result.length > 0) result += ', '
    result += `${months} month${months > 1 ? 's' : ''}`
  }
  // TODO Take translations into consideration?
  return result || 'Less than a month'
}

export const getTimeAgo = (date: string | Date) => {
  const dayjsDate = dayjs(date)
  if (!dayjsDate.isValid()) return ''
  return dayjsDate.fromNow()
}
