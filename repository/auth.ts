import type {
  ForgotPasswordCredentials,
  LoginCredentials,
  LoginResponse,
  NewPasswordCredentials,
} from '~/ts/types/auth.types'

export const authRepository = ({ $api } = useNuxtApp()) => ({
  async login(loginCredentials: LoginCredentials) {
    let { username, password, skipValidation } = loginCredentials
    let BasicAuth = 'Basic ' + btoa(username + ':' + password)
    return $api<LoginResponse>(`/login${skipValidation ? '?skipEmailValidation=true' : ''}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: BasicAuth,
      },
    })
  },
  forgotPassword(forgotPasswordCredentials: ForgotPasswordCredentials) {
    return $api('/forgotpassword', {
      method: 'POST',
      data: forgotPasswordCredentials,
    })
  },
  newPassword(newPasswordCredentials: NewPasswordCredentials) {
    return $api('/newpassword' + window.location.search, {
      method: 'POST',
      data: newPasswordCredentials,
    })
  },
  logOut() {
    return $api('/logout', {
      method: 'POST',
    })
  },
})
