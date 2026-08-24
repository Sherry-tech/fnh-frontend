import type { Platforms } from '~/ts/types/general.types'

export const detectPlatform = (): keyof Platforms | 'Unknown' => {
  const userAgent = navigator.userAgent

  // iPadOS 13+ reports a desktop Safari user agent ("Macintosh"), touch points
  // are the only reliable way to tell it apart from a real Mac.
  const isIPadOS = userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1

  // Order matters: an iPhone user agent contains "like Mac OS X" and an Android
  // one contains "Linux", so the mobile platforms have to be matched first.
  if (/iPhone|iPad|iPod/.test(userAgent) || isIPadOS) return 'iOS'
  if (/Android/i.test(userAgent)) return 'Android'
  if (userAgent.includes('Win')) return 'Windows'
  if (userAgent.includes('Mac')) return 'macOS'
  if (/Linux|X11|CrOS/.test(userAgent)) return 'Linux'

  return 'Unknown'
}
