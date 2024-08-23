import type { CandidatePracticalExp } from '~/ts/types/candidate.types'

/**
 * Gets a duration between dates, e.g. '1 Year 11 Months'
 * @param course The CandidatePracticalExp object type
 * @returns The formatted duration object 
 */
export const getExperienceDuration = (course: CandidatePracticalExp) => {
  const fromMonth = course.fromMonth
  const fromYear = course.fromYear
  const toMonth = course.toMonth
  const toYear = course.toYear
  return getDuration(fromMonth, fromYear, toMonth, toYear)
}