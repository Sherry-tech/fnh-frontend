import type { SelectValue } from '~/ts/types/general.types'

/**
 * The `value`s are persisted on the job ad and matched back when editing, so they stay stable
 * (do not localize); `key` is the message key under `jobManagement.positionLevels`.
 */
const POSITION_LEVELS = [
  { key: 'entry', value: 'Entry level' },
  { key: 'junior', value: 'Junior' },
  { key: 'mid', value: 'Mid level' },
  { key: 'senior', value: 'Senior' },
  { key: 'lead', value: 'Lead' },
] as const

/**
 * Position / seniority levels shared between the AI Interview Question Generator
 * (job-details step) and the Job Advertisement "General Information" form, so both
 * present the exact same dropdown options and store identical `value`s.
 */
export default function usePositionLevels() {
  const { t } = useI18n()

  const positionLevels = computed<SelectValue[]>(() =>
    POSITION_LEVELS.map(level => ({ label: t(`jobManagement.positionLevels.${level.key}`), value: level.value })),
  )

  /** Short display name for a stored value (e.g. "Senior"); anything unrecognised is returned as stored. */
  const positionName = (value?: string) => {
    const level = POSITION_LEVELS.find(item => item.value === value)
    return level ? t(`jobManagement.positionLevels.short.${level.key}`) : value
  }

  return { positionLevels, positionName }
}
