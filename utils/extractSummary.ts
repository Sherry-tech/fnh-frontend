export const extractSummaryContent = (fullText: string): string => {
  // Define the marker we are looking for
  const marker = '**Summary:**'

  // Split the text into two parts: before the marker and after
  const parts = fullText.split(marker)

  // If the marker exists, parts[1] will contain everything after it.
  // We explicitly check length > 1 to ensure the marker was found.
  if (parts.length > 1) {
    // .trim() removes the leading newlines (\n) and whitespace
    return parts[1].trim()
  }

  // Fallback: If the marker isn't found, return an empty string
  // (or return 'fullText' if you prefer to show everything)
  return ''
}
