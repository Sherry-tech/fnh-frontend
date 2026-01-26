import { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

/**
 * This function sets the axios authorization header
 */
export const setAxiosAuthHeader = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const credentials = JSON.parse(localStorage.getItem('authStore') || '{}')?.verification_token
      if (credentials && !config.url?.includes('jobcode/findbyid')) {
        config.headers['Authorization'] = 'Bearer ' + credentials
      } else {
        localStorage.clear()
      }
      return config
    },
    error => {
      return Promise.reject(error)
    },
  )
}
