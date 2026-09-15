export default function useMetruToast() {
  const toast = useToast()
  const nuxtApp = useNuxtApp()

  type ToastPayload = {
    title?: string
    // Store catch blocks pass the raw `e.response.data`: a backend error object or an nginx HTML error page
    message: unknown
  }

  // Resolve translations lazily via the Nuxt-injected i18n instance so this
  // composable can be safely used inside Pinia store setup (which may run
  // before useI18n's setup-context guard is satisfied).
  const tr = (key: string) => {
    const i18n = nuxtApp.$i18n as { t: (k: string) => string } | undefined
    return i18n?.t ? i18n.t(key) : key
  }

  // Vue renders objects as pretty-printed JSON, so show `{ error: true, reason: '...' }` as its reason
  // and replace HTML bodies (e.g. nginx 502 Bad Gateway) with a readable message.
  const toText = (message: unknown) => {
    if (typeof message === 'string') {
      return /<\s*(!doctype|html|head|body)\b/i.test(message) ? tr('global.toasts.serverUnavailable') : message
    }
    if (message && typeof message === 'object') {
      const { reason, error } = message as { reason?: unknown; error?: unknown }
      if (typeof reason === 'string') return reason
      if (typeof error === 'string') return error
    }
    return message
  }

  const showSuccess = (payload: ToastPayload) => {
    toast.add({
      severity: 'success',
      summary: payload.title || tr('global.toasts.success'),
      detail: toText(payload.message) || 'Action was successful',
      life: 6000,
    })
  }
  const showError = (payload: ToastPayload) => {
    toast.add({
      severity: 'error',
      summary: payload.title || tr('global.toasts.error'),
      detail: toText(payload.message) || 'There was an error',
      life: 6000,
    })
  }
  const showWarning = (payload: ToastPayload) => {
    toast.add({
      severity: 'warn',
      summary: payload.title || tr('global.toasts.warning'),
      detail: toText(payload.message) || 'There is a warning',
      life: 6000,
    })
  }
  const showInfo = (payload: ToastPayload) => {
    toast.add({
      severity: 'info',
      summary: payload.title || tr('global.toasts.information'),
      detail: toText(payload.message) || 'Here is some information',
      life: 6000,
    })
  }

  return {
    showSuccess,
    showError,
    showInfo,
    showWarning,
  }
}
