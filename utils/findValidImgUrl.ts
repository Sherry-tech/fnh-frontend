export function findValidImageURL(urls: string[]) {
  const imagePattern = /\.(jpg|jpeg|png|gif|webp)$/i
  for (const url of urls) {
    if (imagePattern.test(url)) {
      return url
    }
  }
  return null
}
