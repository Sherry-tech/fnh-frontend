import type { ForgotPasswordCredentials, LoginCredentials, NewPasswordCredentials } from '~/ts/types/auth.types'
import { authRepository } from '~/repository/auth'

export const useAuthStore = defineStore(
  'authStore',
  () => {
    const auth = authRepository()

    let isLoggedIn = ref(false)
    let isPasswordResetInitiated = ref(false)
    let verification_token = ref('')
    let userType = ref('')

    let login = async (loginCredentials: LoginCredentials) => {
      try {
        let response = await auth.login(loginCredentials)
        let loginResponse = response.data
        isLoggedIn.value = true
        verification_token.value = loginResponse.verification_token
        userType.value = loginResponse.userType
        return loginResponse
      } catch (error) {
        console.error(error)
      }
    }

    let forgotPassword = async (forgotPasswordCredentials: ForgotPasswordCredentials) => {
      try {
        let response = await auth.forgotPassword(forgotPasswordCredentials)
        isPasswordResetInitiated.value = true
      } catch (error) {
        console.error(error)
      }
    }

    let newPassword = async (newPasswordCredentials: NewPasswordCredentials) => {
      try {
        let response = await auth.newPassword(newPasswordCredentials)
      } catch (error) {
        console.error(error)
      }
    }

    let logOut = async () => {
      try {
        let response = await auth.logOut()
        isLoggedIn.value = false
        verification_token.value = ''
        userType.value = ''
      } catch (error) {
        console.error(error)
      }
    }

    return { isLoggedIn, userType, verification_token, login, forgotPassword, newPassword, logOut }
  },
  { persist: true },
)
