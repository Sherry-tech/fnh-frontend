// import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

// /**
//  * This function sets the axios accept-language header
//  * @param {String} language The language to be set in the request header.
//  * If undefined, the language value will be taken from the cookie or set to "en-EN" by default.
//  */
// export const setAxiosAcceptLangHeader = (instance: AxiosInstance) => {
//   const cookieLang = getCookieValue('lang')

//   const { locale } = useI18n()

//   let languages = {
//     en: 'en-US,en;q=0.9',
//     de: 'de-DE,de;q=0.9',
//   }

//   let selectedLanguage = languages.en

//   if (locale) selectedLanguage = languages[locale as unknown as keyof typeof languages]
//   else if (cookieLang) selectedLanguage = languages[cookieLang as keyof typeof languages]

//   instance.interceptors.request.use(
//     (config: InternalAxiosRequestConfig) => {
//       config.headers['Accept-Language'] = selectedLanguage
//       return config
//     },
//     error => {
//       return Promise.reject(error)
//     },
//   )
// }
