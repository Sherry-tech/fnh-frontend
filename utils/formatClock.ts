/** Seconds → "m:ss" (e.g. 90 → "1:30", 8 → "0:08"). Negative or missing values read as 0:00. */
export const formatClock = (seconds?: number) => {
  const total = Math.max(0, Math.round(seconds ?? 0))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
