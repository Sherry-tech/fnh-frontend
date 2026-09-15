import axios, { type AxiosInstance } from 'axios'

export default defineNuxtPlugin(() => {
  const { $i18n } = useNuxtApp()
  const { locale } = $i18n

  const api: AxiosInstance = axios.create({
    baseURL: useRuntimeConfig().public.apiUrl,
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': locale.value, // Set Accept-Language header based on current locale
    },
  })

  const apiV1: AxiosInstance = axios.create({
    baseURL: useRuntimeConfig().public.apiUrl + '/v1',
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

  const apiV3: AxiosInstance = axios.create({
    baseURL: useRuntimeConfig().public.apiUrl + '/metru/v3',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': locale.value, // Set Accept-Language header based on current locale
    },
  })

  setAxiosDefaultHeaders(api)
  setAxiosDefaultHeaders(apiV1)
  setAxiosDefaultHeaders(apiV2)
  setAxiosDefaultHeaders(apiV3)

  setAxiosUnauthorizedHandler(api)
  setAxiosUnauthorizedHandler(apiV1)
  setAxiosUnauthorizedHandler(apiV2)
  setAxiosUnauthorizedHandler(apiV3)

  return {
    provide: { api, apiV1, apiV2, apiV3 },
  }
})
