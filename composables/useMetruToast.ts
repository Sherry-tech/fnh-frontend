export default function useMetruToast() {
  const toast = useToast()
  const nuxtApp = useNuxtApp()

  type ToastPayload = {
    title?: string
    message: string
  }

  // Resolve translations lazily via the Nuxt-injected i18n instance so this
  // composable can be safely used inside Pinia store setup (which may run
  // before useI18n's setup-context guard is satisfied).
  const tr = (key: string) => {
    const i18n = nuxtApp.$i18n as { t: (k: string) => string } | undefined
    return i18n?.t ? i18n.t(key) : key
  }

  const showSuccess = (payload: ToastPayload) => {
    toast.add({
      severity: 'success',
      summary: payload.title || tr('global.toasts.success'),
      detail: payload.message || 'Action was successful',
      life: 6000,
    })
  }
  const showError = (payload: ToastPayload) => {
    toast.add({
      severity: 'error',
      summary: payload.title || tr('global.toasts.error'),
      detail: payload.message || 'There was an error',
      life: 6000,
    })
  }
  const showWarning = (payload: ToastPayload) => {
    toast.add({
      severity: 'warn',
      summary: payload.title || tr('global.toasts.warning'),
      detail: payload.message || 'There is a warning',
      life: 6000,
    })
  }
  const showInfo = (payload: ToastPayload) => {
    toast.add({
      severity: 'info',
      summary: payload.title || tr('global.toasts.information'),
      detail: payload.message || 'Here is some information',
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
