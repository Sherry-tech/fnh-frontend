import type { SelectValue } from '~/ts/types/general.types'

/**
 * Position / seniority levels shared between the AI Interview Question Generator
 * (job-details step) and the Job Advertisement "General Information" form, so both
 * present the exact same dropdown options and store identical `value`s.
 *
 * The `value`s are intentionally kept stable (do not localize) — they are persisted
 * on the job ad and matched back when editing.
 */
export default function usePositionLevels() {
  const positionLevels: SelectValue[] = [
    { label: 'Entry level (0-1 years)', value: 'Entry level' },
    { label: 'Junior (1-3 years)', value: 'Junior' },
    { label: 'Mid level (3-5 years)', value: 'Mid level' },
    { label: 'Senior (5-10 years)', value: 'Senior' },
    { label: 'Lead / Expert (10+ years)', value: 'Lead' },
  ]

  return { positionLevels }
}
