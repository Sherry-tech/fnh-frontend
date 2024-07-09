import { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

/**
 * This function sets the axios accept-language header
 * @param {String} language The language to be set in the request header.
 * If undefined, the language value will be taken from the cookie or set to "en-EN" by default.
 */
export const setAxiosAcceptLangHeader = (instance: AxiosInstance) => {
  const { $i18n } = useNuxtApp()

  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      config.headers['Accept-Language'] = $i18n.locale.value
      return config
    },
    error => {
      return Promise.reject(error)
    },
  )
}
