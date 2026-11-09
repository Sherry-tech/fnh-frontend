export type ConnectionQuality = 'checking' | 'good' | 'fair' | 'weak' | 'unknown'

/**
 * Rough download-speed check against a static file, in real Mbit/s.
 *
 * Same thresholds as components/VideoInterviewNetworkTest.vue (< 3 weak, 3–5 fair, > 5 good), but that
 * component divides bits/ms by 10 000 instead of 1 000, so it reports a tenth of the real speed and shows
 * "Poor" on almost every phone. `no-store` keeps a cached copy (the speaker test plays the same file)
 * from faking a fast result.
 */
export default function useConnectionQuality(url = '/mp3/check.mp3') {
  const quality = ref<ConnectionQuality>('checking')
  const mbps = ref<number>()

  const check = async () => {
    quality.value = 'checking'
    try {
      const startedAt = performance.now()
      const response = await fetch(`${url}?speedcheck=${Date.now()}`, { cache: 'no-store' })
      if (!response.ok) throw new Error(`Speed check failed: ${response.status}`)
      const bytes = (await response.arrayBuffer()).byteLength
      const seconds = (performance.now() - startedAt) / 1000
      mbps.value = (bytes * 8) / seconds / 1_000_000
      quality.value = mbps.value < 3 ? 'weak' : mbps.value <= 5 ? 'fair' : 'good'
    } catch (e) {
      console.warn(e)
      quality.value = 'unknown'
    }
  }

  return { quality, mbps, check }
}
