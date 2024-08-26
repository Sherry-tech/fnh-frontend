import type { CandidateEducation } from '~/ts/types/candidate.types'

/**
 * Gets a duration between dates, e.g. '1 Year 11 Months'
 * @param course The CandidateEducation object type
 * @returns The formatted duration object 
 */
export const getCourseDuration = (course: CandidateEducation) => {
  const fromMonth = course.courseFromMonth
  const fromYear = course.courseFromYear
  const toMonth = course.courseToMonth
  const toYear = course.courseToYear
  return getDuration(fromMonth, fromYear, toMonth, toYear)
}