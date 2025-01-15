import dayjs from 'dayjs'

/**
 * Formats a time range, e.g. '01/2020 - Present'
 * @param fromMonth The month the experience started
 * @param fromYear The year the experience started
 * @param toMonth The month the experience ended
 * @param toYear The year the experience ended
 * @returns The formatted time range
 */
export const formatTimeRange = (fromMonth: string, fromYear: string, toMonth: string, toYear: string) => {
  const from = dayjs(`${fromMonth}/${fromYear}`, 'MM/YYYY').format('YYYY MMM')
  let to = 'Present'
  const dayjsStr = `${toMonth}/${toYear}`
  if (dayjs(dayjsStr, 'MM/YYYY').isValid() && +toMonth > 0 && +toYear > 0) {
    to = dayjs(dayjsStr, 'MM/YYYY').format('YYYY MMM')
  }
  return `${from} - ${to}`
}
