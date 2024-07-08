/**
 * Converts camelCase to sentence case, ensuring only the first letter of the string is capitalized.
 * @param str The camelCase string to convert
 * @returns The formatted string
 */
export const camelCaseToSentenceCase = (str: string) => {
  return str
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^./, s => s.toUpperCase())
}