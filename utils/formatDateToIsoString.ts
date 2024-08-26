import dayjs from 'dayjs'

/**
 * Converts a date string to ISO standard format (yyyy/mm/dd)
 * @param dateInput The date/date-string to convert
 * @returns The formatted string
 */
export const formatDateToIsoString = (dateInput?: string | Date) => {
  if (!dateInput) return ''
  const date = dayjs(dateInput)
  if (!date.isValid()) return ''
  return date.format('YYYY/MM/DD')
}