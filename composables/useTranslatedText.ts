import type { MaybeRefOrGetter } from 'vue'

/**
 * Keeps a piece of English-only API text (the AI evaluation summary) in sync
 * with the active i18n locale.
 *
 * Renders the source text straight away and swaps in the translation once it
 * resolves — the block never flashes empty, and on `en` (or a cache hit from an
 * earlier switch) nothing is fetched at all. Any failure leaves the English
 * text in place; see `utils/googleTranslate.ts`.
 */
export const useTranslatedText = (source: MaybeRefOrGetter<string | undefined | null>) => {
  const { locale } = useI18n()
  const { googleTranslateApiKey } = useRuntimeConfig().public
  const text = ref('')

  // Guards against a slow request for a previous locale/candidate landing after
  // a newer one and overwriting it.
  let latestRequest = 0

  watch(
    [() => toValue(source) ?? '', locale],
    async ([value, lang]) => {
      const requestId = ++latestRequest
      text.value = value

      if (!value.trim() || lang === TRANSLATION_SOURCE_LANG) return

      const cached = getCachedTranslation(value, lang)
      if (cached !== undefined) {
        text.value = cached
        return
      }

      const translation = await translateText(value, lang, googleTranslateApiKey as string | undefined)
      if (requestId === latestRequest) text.value = translation
    },
    { immediate: true },
  )

  return text
}
