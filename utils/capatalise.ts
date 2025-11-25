function capitalizeFirstLetter(str: string): string {
  if (typeof str !== 'string' || str.length === 0) {
    return '' // Handle empty or non-string inputs
  }
  return str.toLowerCase().charAt(0).toUpperCase() + str.slice(1)
}
export default capitalizeFirstLetter
