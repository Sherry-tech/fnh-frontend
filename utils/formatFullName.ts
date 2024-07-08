/**
 * Capitalizes first and last name, returns 'Unknown User' if either is empty
 * @param firstName
 * @param lastName
 * @returns The formatted full name
 */
export const formatFullName = (firstName: string, lastName: string) => {
  if (!firstName.length || !lastName.length) {
    return 'Unknown User'
  }
  return `${firstName.charAt(0).toUpperCase() + firstName.slice(1)} ${lastName.charAt(0).toUpperCase() + lastName.slice(1)}`
}
