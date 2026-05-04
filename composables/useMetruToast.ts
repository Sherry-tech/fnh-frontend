export default function useMetruToast() {
  const toast = useToast()
  const { t } = useI18n()

  type ToastPayload = {
    title?: string
    message: string
  }

  const showSuccess = (payload: ToastPayload) => {
    toast.add({
      severity: 'success',
      summary: payload.title || t('global.toasts.success'),
      detail: payload.message || 'Action was successful',
      life: 6000,
    })
  }
  const showError = (payload: ToastPayload) => {
    toast.add({
      severity: 'error',
      summary: payload.title || t('global.toasts.error'),
      detail: payload.message || 'There was an error',
      life: 6000,
    })
  }
  const showWarning = (payload: ToastPayload) => {
    toast.add({
      severity: 'warn',
      summary: payload.title || t('global.toasts.warning'),
      detail: payload.message || 'There is a warning',
      life: 6000,
    })
  }
  const showInfo = (payload: ToastPayload) => {
    toast.add({
      severity: 'info',
      summary: payload.title || t('global.toasts.information'),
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
