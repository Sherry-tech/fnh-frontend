/**
 * Machine translation for free text the API only ever returns in English —
 * today that is the AI evaluation summary stored on the jobcode
 * (`OpenApiEvaluation[0].candidate_evalution[].summary`).
 *
 * Static UI copy does NOT belong here — it goes into `lang/<code>/*.json`.
 *
 * Two backends, picked automatically:
 *  - Google Cloud Translation v2 when `GOOGLE_TRANSLATE_API_KEY` is set
 *    (`runtimeConfig.public.googleTranslateApiKey`) — the billed, supported one.
 *  - The keyless `translate_a/single` endpoint otherwise, so the feature works
 *    out of the box. It sends `Access-Control-Allow-Origin: *`, but it is
 *    undocumented and rate limited, hence the concurrency cap below.
 *
 * Everything is best effort: any failure resolves to the untranslated source,
 * because a missing translation must never blank out an evaluation.
 */

const SOURCE_LANG = 'en'
const PUBLIC_ENDPOINT = 'https://translate.googleapis.com/translate_a/single'
const CLOUD_ENDPOINT = 'https://translation.googleapis.com/language/translate/v2'

/** Survives SPA navigation; seeded from sessionStorage so a reload is free too. */
const memoryCache = new Map<string, string>()
/** De-dupes the same text+locale while a request is still in flight. */
const inflight = new Map<string, Promise<string>>()

const CACHE_STORAGE_KEY = 'aiTranslationCache'
const MAX_CACHED_ENTRIES = 200
/** A locale switch fans out one request per rendered candidate — keep it civil. */
const MAX_CONCURRENT_REQUESTS = 4

let hydrated = false

const cacheKey = (text: string, lang: string) => `${lang}::${text}`

const hydrateCache = () => {
  if (hydrated) return
  hydrated = true
  try {
    const raw = sessionStorage.getItem(CACHE_STORAGE_KEY)
    if (!raw) return
    for (const [key, value] of Object.entries(JSON.parse(raw) as Record<string, string>)) {
      if (typeof value === 'string') memoryCache.set(key, value)
    }
  } catch {
    /* corrupt payload or storage disabled — the in-memory cache still works */
  }
}

const persistCache = () => {
  try {
    // Map preserves insertion order, so slicing from the end keeps the newest.
    const entries = [...memoryCache.entries()].slice(-MAX_CACHED_ENTRIES)
    sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)))
  } catch {
    /* quota exceeded / private mode */
  }
}

let activeRequests = 0
const waiting: Array<() => void> = []

const withConcurrencyLimit = async <T>(task: () => Promise<T>): Promise<T> => {
  if (activeRequests >= MAX_CONCURRENT_REQUESTS) {
    await new Promise<void>(resolve => waiting.push(resolve))
  }
  activeRequests++
  try {
    return await task()
  } finally {
    activeRequests--
    waiting.shift()?.()
  }
}

const translateViaCloudApi = async (text: string, targetLang: string, apiKey: string) => {
  const res = await fetch(`${CLOUD_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, source: SOURCE_LANG, target: targetLang, format: 'text' }),
  })
  if (!res.ok) throw new Error(`Google Translate responded ${res.status}`)
  const data = await res.json()
  return (data?.data?.translations?.[0]?.translatedText as string) || ''
}

const translateViaPublicEndpoint = async (text: string, targetLang: string) => {
  const query = new URLSearchParams({ client: 'gtx', sl: SOURCE_LANG, tl: targetLang, dt: 't', q: text })
  const res = await fetch(`${PUBLIC_ENDPOINT}?${query}`)
  if (!res.ok) throw new Error(`Google Translate responded ${res.status}`)
  const data = await res.json()
  // Shape: [[[chunk, original, …], [chunk, original, …]], …] — longer text comes
  // back split per sentence, so the chunks have to be re-joined in order.
  if (!Array.isArray(data?.[0])) return ''
  return data[0].map((chunk: unknown) => (Array.isArray(chunk) ? (chunk[0] ?? '') : '')).join('')
}

export const translateText = async (text: string, targetLang: string, apiKey?: string): Promise<string> => {
  const source = text?.trim()
  if (!source || !targetLang || targetLang === SOURCE_LANG) return text

  hydrateCache()

  const key = cacheKey(source, targetLang)
  const cached = memoryCache.get(key)
  if (cached !== undefined) return cached

  const pending = inflight.get(key)
  if (pending) return pending

  const request = withConcurrencyLimit(() =>
    apiKey ? translateViaCloudApi(source, targetLang, apiKey) : translateViaPublicEndpoint(source, targetLang),
  )
    .then(result => {
      const translation = result || text
      memoryCache.set(key, translation)
      persistCache()
      return translation
    })
    // Not cached, so a transient failure is retried the next time it renders.
    .catch(() => text)
    .finally(() => inflight.delete(key))

  inflight.set(key, request)
  return request
}

export const getCachedTranslation = (text: string, targetLang: string) => {
  const source = text?.trim()
  if (!source || targetLang === SOURCE_LANG) return undefined
  hydrateCache()
  return memoryCache.get(cacheKey(source, targetLang))
}

export const TRANSLATION_SOURCE_LANG = SOURCE_LANG
