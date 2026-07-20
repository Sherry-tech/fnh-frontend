import axios, { isAxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios'

export type UploadWithRetryOptions = {
  /**
   * Reports progress 0-100. The value is monotonic: retries restart the transfer but the
   * reported percent never goes backwards, it creeps forward between attempts (capped
   * below 100) and jumps to 100 when the upload actually completes.
   */
  onProgress?: (percent: number) => void
  /** Axios instance to send the request with (defaults to the global axios). */
  client?: AxiosInstance
  /** Total attempts before giving up (first try included). */
  maxAttempts?: number
  /** Abort an attempt when no upload progress happens for this long. */
  stallMs?: number
}

// Some IPs in S3's rotating DNS pool are unreachable from certain ISPs (TLS handshake
// reset, e.g. by DPI middleboxes). The browser pins its resolved IP for ~60s, so rapid
// retries all hit the same dead IP; the schedule must outlive that window so a retry
// runs on a fresh DNS answer. Failed attempts are instant, so the wall-clock cost of
// the early retries is negligible.
const RETRY_BACKOFF_MS = [500, 1_000, 2_000, 4_000, 8_000, 16_000, 30_000]

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Only an explicit `false` counts — `navigator.onLine` is unreliable as a "we are online" signal.
const isExplicitlyOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false

/**
 * Transient failures (request never sent, stalled/aborted connection, 5xx) are worth
 * retrying; 4xx responses (e.g. an expired upload link) fail the same way every time.
 */
export const isRetryableUploadError = (e: unknown) => {
  if (!isAxiosError(e)) return false
  if (e.response) return e.response.status >= 500
  return true
}

const uploadWithStallGuard = async (
  config: AxiosRequestConfig,
  client: AxiosInstance,
  stallMs: number,
  onProgress?: (percent: number) => void,
) => {
  const controller = new AbortController()
  let stallTimer: ReturnType<typeof setTimeout> | undefined
  const resetStallGuard = () => {
    clearTimeout(stallTimer)
    stallTimer = setTimeout(() => controller.abort(), stallMs)
  }
  onProgress?.(0)
  resetStallGuard()
  try {
    return await client({
      ...config,
      signal: controller.signal,
      onUploadProgress: progressEvent => {
        resetStallGuard()
        if (progressEvent.total) onProgress?.(Math.round((progressEvent.loaded * 100) / progressEvent.total))
      },
    })
  } finally {
    clearTimeout(stallTimer)
  }
}

/**
 * Sends an upload request that can survive flaky mobile networks:
 * - a stall watchdog aborts the attempt when no bytes move for `stallMs`
 *   (mobile connections often hang forever without ever erroring),
 * - transient failures are retried automatically with backoff,
 * - when the device is known offline, or the error cannot heal on its own (4xx),
 *   it fails fast so the caller can show its recovery UI instead of burning retries.
 */
// While waiting between retries the bar creeps up to here so the user sees movement;
// the remaining distance to 100 is only covered by a real completed upload.
const FAKE_PROGRESS_CAP = 95

export const uploadWithRetry = async (config: AxiosRequestConfig, options: UploadWithRetryOptions = {}) => {
  const { onProgress, client = axios, maxAttempts = 8, stallMs = 30_000 } = options
  if (!config.url) throw new Error('Upload URL is missing')

  let displayed = 0
  const report = (percent: number) => {
    if (percent > displayed) {
      displayed = percent
      onProgress?.(displayed)
    }
  }
  // Ticks +1/s toward the cap so the bar keeps moving through connection setup, stalls
  // and retry waits; real transfer progress overtakes it whenever bytes actually flow.
  const creep = setInterval(() => report(Math.min(FAKE_PROGRESS_CAP, displayed + 1)), 1_000)

  try {
    for (let attempt = 1; ; attempt++) {
      try {
        const response = await uploadWithStallGuard(config, client, stallMs, report)
        report(100)
        return response
      } catch (e) {
        if (attempt >= maxAttempts || !isRetryableUploadError(e) || isExplicitlyOffline()) throw e
        await sleep(RETRY_BACKOFF_MS[attempt - 1] ?? 4_000)
      }
    }
  } finally {
    clearInterval(creep)
  }
}
