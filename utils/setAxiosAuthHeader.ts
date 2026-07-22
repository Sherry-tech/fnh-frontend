import { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

/**
 * This function sets the axios authorization header
 */
export const setAxiosAuthHeader = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const credentials = JSON.parse(localStorage.getItem('authStore') || '{}')?.verification_token
      // Only the public job-ad viewer (jobcode/findbyid?id=...&noauth=true) must go token-free.
      // The apply-to-job call reuses the same path (jobcode/findbyid?jobad=1&bookingid=...) and
      // DOES need the token, so match the public ?id= variant specifically instead of the whole path.
      if (credentials && !config.url?.includes('jobcode/findbyid?id=')) {
        config.headers['Authorization'] = 'Bearer ' + credentials
      }
      return config
    },
    error => {
      return Promise.reject(error)
    },
  )
}
