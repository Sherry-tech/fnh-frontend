import dayjs from 'dayjs'

/**
 * Gets a duration between dats, e.g. '1 Year 11 Months'
 * @param fromMonth The month the experience started
 * @param fromYear The year the experience started
 * @param toMonth The month the experience ended
 * @param toYear The year the experience ended
 * @returns The formatted duration object
 */
export const getDuration = (fromMonth: string, fromYear: string, toMonth: string, toYear: string) => {
  const from = dayjs(`${fromMonth}/${fromYear}`, 'MM/YYYY')
  let to = dayjs()
  if (toMonth !== '-1' || toYear !== '-1') to = dayjs(`${toMonth}/${toYear}`, 'MM/YYYY')
  const totalMonths = to.diff(from, 'M')
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const formattedYears = years === 0 || years > 1 ? `${years} Years` : `${years} Year`
  const formattedMonths = months === 0 || months > 1 ? `${months} Months` : `${months} Month`
  return {
    formattedYears,
    formattedMonths,
  }
}
