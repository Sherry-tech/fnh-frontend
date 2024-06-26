export const getCookieValue = (name: string): string | undefined => {
  const b = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)')
  return b ? b.pop() : ''
}
