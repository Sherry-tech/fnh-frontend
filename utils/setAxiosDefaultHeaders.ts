import type { AxiosInstance } from 'axios'

/**
 * This function sets the default headers for the axios requests.
 */
export const setAxiosDefaultHeaders = (instance: AxiosInstance) => {
  setAxiosAuthHeader(instance)
  // setAxiosAcceptLangHeader(instance)
}
