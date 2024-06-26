import axios, { type AxiosInstance } from 'axios'

export default defineNuxtPlugin(nuxtApp => {
  const { $i18n } = useNuxtApp()
  const { locale } = $i18n

  const api: AxiosInstance = axios.create({
    baseURL: useRuntimeConfig().public.apiUrl,
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': locale.value, // Set Accept-Language header based on current locale
    },
  })

  const apiV2: AxiosInstance = axios.create({
    baseURL: useRuntimeConfig().public.apiUrl + '/v2',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': locale.value, // Set Accept-Language header based on current locale
    },
  })

  setAxiosDefaultHeaders(api)
  setAxiosDefaultHeaders(apiV2)

  return {
    provide: { api, apiV2 },
  }
})
