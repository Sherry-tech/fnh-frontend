import { isAxiosError, type AxiosInstance } from 'axios'
import { recruiterRepository } from '~/repository/recruiter'
import { candidateRepository } from '~/repository/candidate'

let isVerifyingSession = false

/**
 * A 401 does not always mean the session is dead: role-scoped endpoints answer a valid token with 401
 * (e.g. an admin token on `/jobcode/delete/product`) and `metru/v3` reports a database outage as 401.
 * So re-check the user's own identity endpoint and only end the session if that is rejected too
 * (recruiter info answers an unknown token with 404, candidate details with 401).
 * Admins have no identity endpoint and are left alone.
 */
const verifySession = async (nuxtApp: ReturnType<typeof useNuxtApp>) => {
  if (isVerifyingSession) return
  isVerifyingSession = true
  const authStore = nuxtApp.runWithContext(() => useAuthStore())
  try {
    if (authStore.isRecruiter) await recruiterRepository(nuxtApp).getInfo()
    else if (authStore.isCandidate) await candidateRepository(nuxtApp).getDetails()
  } catch (e) {
    if (isAxiosError(e) && [401, 404].includes(e.response?.status ?? 0)) await authStore.forceLogout()
  } finally {
    isVerifyingSession = false
  }
}

/**
 * This function logs the user out when a 401 turns out to come from an expired/revoked token.
 * The check runs in the background (not awaited) so the identity request's own 401 can't deadlock on it.
 */
export const setAxiosUnauthorizedHandler = (instance: AxiosInstance) => {
  const nuxtApp = useNuxtApp()

  instance.interceptors.response.use(
    response => response,
    error => {
      if (isAxiosError(error) && error.response?.status === 401) {
        const authStore = nuxtApp.runWithContext(() => useAuthStore())
        if (authStore.isLoggedIn) void verifySession(nuxtApp)
      }
      return Promise.reject(error)
    },
  )
}
