// Normalize a sender string like "John Doe <john@example.com>" to "john@example.com".
// Falls back to the trimmed/lowercased input when no angle-bracket form is present.
export const extractEmail = (raw?: string | null): string => {
  if (!raw) return ''
  const match = raw.match(/<([^>]+)>/)
  return (match ? match[1] : raw).trim().toLowerCase()
}
