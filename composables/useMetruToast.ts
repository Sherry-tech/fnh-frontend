export default function useMetruToast() {
  const toast = useToast()

  type ToastPayload = {
    title?: string
    message: string
  }

  const showSuccess = (payload: ToastPayload) => {
    toast.add({
      severity: 'success',
      summary: payload.title || 'Success',
      detail: payload.message || 'Action was successful',
      life: 3000,
    })
  }
  const showError = (payload: ToastPayload) => {
    toast.add({
      severity: 'error',
      summary: payload.title || 'Error',
      detail: payload.message || 'There was an error',
      life: 3000,
    })
  }
  const showWarning = (payload: ToastPayload) => {
    toast.add({
      severity: 'warn',
      summary: payload.title || 'Warning',
      detail: payload.message || 'There is a warning',
      life: 3000,
    })
  }
  const showInfo = (payload: ToastPayload) => {
    toast.add({
      severity: 'info',
      summary: payload.title || 'Information',
      detail: payload.message || 'Here is some information',
      life: 3000,
    })
  }

  return {
    showSuccess,
    showError,
    showInfo,
    showWarning,
  }
}
