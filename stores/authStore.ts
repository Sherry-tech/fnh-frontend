import type {
  ActivationLinkPayload,
  CandidatePayload,
  EmailPayload,
  ForgotPasswordCredentials,
  InviteList,
  InviteRegisterPayload,
  LoginCredentials,
  LoginResponse,
  NewPasswordCredentials,
  RecArray,
  RecruiterPayload,
  RegistrationReponse,
  ResetPasswordPayload,
  SettingsPayload,
  updateNamePayload,
} from '~/ts/types/auth.types'
import { authRepository } from '~/repository/auth'
import { AxiosError } from 'axios'
import type { Company } from '~/ts/types/jobcode.types'
import { useEmailStore } from './emailStore'

export const useAuthStore = defineStore(
  'authStore',
  () => {
    const auth = authRepository()
    const route = useRoute()
    const router = useRouter()
    const { showSuccess, showWarning } = useMetruToast()
    const { $i18n } = useNuxtApp()
    const { updateEmailList } = useEmailStore()
    const chat = useChat()
    const { recruiterInfo } = storeToRefs(useRecruiterStore())
    const companyInfo = ref<Company | undefined>()
    const isLoggedIn = ref(false)
    const isPasswordResetInitiated = ref(false)
    const recruiters = ref<RecArray | []>([])
    const verification_token = ref('')
    const pendingList = ref<InviteList[]>([])
    const userEmail = ref<string | undefined>()
    const userType = ref<LoginResponse['userType']>('')
    const userData = ref<RegistrationReponse | undefined>()
    const isCandidate = computed(() => userType.value === 'Candidate')
    const isRecruiter = computed(() => userType.value === 'Recruiter')
    // Admin accounts come back from the login API with userType 'User'
    const isAdmin = computed(() => userType.value === 'User')

    const login = async (loginCredentials: LoginCredentials) => {
      try {
        const response = await auth.login(loginCredentials)
        const loginResponse = response.data
        isLoggedIn.value = true
        verification_token.value = loginResponse.verification_token
        userType.value = loginResponse.userType
        userEmail.value = loginCredentials.username
        chat.init({ fromEmail: loginCredentials.username, token: loginResponse.verification_token })
        showSuccess({ message: $i18n.t('global.toasts.welcome') })
        return loginResponse
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          const data = error?.response?.data
          // Backend returns this message in English only — translate it client-side
          const isInvalidCredentials = typeof data === 'string' && /username or password is incorrect/i.test(data)
          showWarning({ message: isInvalidCredentials ? $i18n.t('global.toasts.invalidCredentials') : data })
          throw error
        }
      }
    }

    const getCompanyInfo = async (companyName?: string) => {
      try {
        const response = await auth.getCompanyInfo(companyName)
        companyInfo.value = response.data
        return response.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })

          throw error
        }
      }
    }

    const getRecList = async () => {
      try {
        const response = await auth.getRecruiterList()
        recruiters.value = response.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const inviteRegister = async (payload: InviteRegisterPayload) => {
      try {
        const response = await auth.inviteRegister(payload)
        recruiters.value = response.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const getPendingList = async () => {
      try {
        const response = await auth.pendingList()
        pendingList.value = response.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const inviteUser = async (payload: {
      invite: { email: string; firstName: string; lastName: string; recruiterDepartment: string[] }[]
    }) => {
      try {
        const response = await auth.inviteUser(payload)
        // recruiters.value = response.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          if (error?.response?.data.includes('found in db')) {
            const email = error?.response?.data.split(' ').at(-1)
            showWarning({ message: `Email, ${email} already in use` })
          }
          throw error
        }
      }
    }

    const removeUser = async (email: string) => {
      try {
        const response = await auth.removeUser(email)
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const forgotPassword = async (forgotPasswordCredentials: ForgotPasswordCredentials) => {
      try {
        await auth.forgotPassword(forgotPasswordCredentials)
        isPasswordResetInitiated.value = true
        showSuccess({ message: 'We have sent you instructions to reset your password.' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const resetPassword = async (resetPasswordPayload: ResetPasswordPayload) => {
      try {
        await auth.resetPassword(resetPasswordPayload)
        showSuccess({ message: 'Password reset successfully.' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const updateName = async (updateNamePayload: updateNamePayload) => {
      try {
        await auth.updateName(updateNamePayload)
        showSuccess({ message: 'Name updated successfully' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const sendMail = async (mailPayload: EmailPayload) => {
      try {
        await auth.sendMail(mailPayload)
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const updateCandidateEmail = async (updateEmailPayload: { email: string }) => {
      try {
        await auth.updateCandidateEmail(updateEmailPayload)
        showSuccess({ message: 'Email updated successfully' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const updateRecruiterEmail = async (updateEmailPayload: { email: string }) => {
      try {
        await auth.updateRecruiterEmail(updateEmailPayload)
        showSuccess({ message: 'Email updated successfully' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const updateSettings = async (settingsPayload: SettingsPayload) => {
      try {
        await auth.updateSettings(settingsPayload)
        showSuccess({ message: 'Notifications settings updated successfully' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const getSettings = async () => {
      try {
        const res = await auth.getSettings()
        return res.data
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const newPassword = async (newPasswordCredentials: NewPasswordCredentials) => {
      try {
        await auth.newPassword(newPasswordCredentials)
        showSuccess({ message: 'Your Password has been reset successfully.' })
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    // Local-only teardown: must not depend on the API, or a dead token / 502 leaves the user stuck logged in
    const clearSession = () => {
      isLoggedIn.value = false
      updateEmailList([])
      verification_token.value = ''
      userType.value = ''
      userEmail.value = ''
      recruiterInfo.value = null
      localStorage.clear()
      chat.destroy()
    }

    const logOut = async () => {
      try {
        await auth.logOut()
      } catch (error: unknown) {
        // Server-side logout is best-effort; it fails when the token is already expired or the API is down
        console.error(error instanceof AxiosError ? error?.response?.data : error)
      } finally {
        clearSession()
      }
      showSuccess({ message: $i18n.t('global.toasts.loggedOut') })
    }

    // Ends a session the API has rejected and sends the user to the (tenant) login page
    const forceLogout = async () => {
      if (!isLoggedIn.value) return
      const companyName = companyInfo.value?.compName
      clearSession()
      await router.push(companyName ? `/${companyName}/signup/login` : '/signup/login')
    }

    const registerCandidate = async (candidatePayload: CandidatePayload) => {
      try {
        const response = await auth.registerCandidate(candidatePayload)
        const candidateData = response.data
        userData.value = candidateData
        showSuccess({ message: 'Activation link sent, Please check your E-mail' })
        return candidateData
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const registerRecruiter = async (recruiterPayload: RecruiterPayload) => {
      try {
        const response = await auth.registerRecruiter(recruiterPayload)
        const recruiterData = response.data
        userData.value = recruiterData
        showSuccess({ message: 'Activation link sent, Please check your E-mail' })
        return recruiterData
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    const requestNewActivationlink = async (activationLinkPayload: ActivationLinkPayload) => {
      try {
        const response = await auth.requestNewActivationlink(activationLinkPayload)
        const responseData = response.data
        showSuccess({ message: 'Activation link sent, Please check your E-mail' })
        return responseData
      } catch (error: unknown) {
        if (error instanceof AxiosError) {
          console.error(error?.response?.data)
          showWarning({ message: error?.response?.data })
          throw error
        }
      }
    }

    return {
      isLoggedIn,
      userType,
      updateName,
      isCandidate,
      isRecruiter,
      isAdmin,
      getSettings,
      userEmail,
      userData,
      getPendingList,
      inviteUser,
      removeUser,
      inviteRegister,
      companyInfo,
      verification_token,
      resetPassword,
      login,
      getCompanyInfo,
      getRecList,
      recruiters,
      pendingList,
      updateCandidateEmail,
      forgotPassword,
      newPassword,
      updateSettings,
      updateRecruiterEmail,
      logOut,
      clearSession,
      forceLogout,
      sendMail,
      registerCandidate,
      registerRecruiter,
      requestNewActivationlink,
    }
  },
  { persist: true },
)
