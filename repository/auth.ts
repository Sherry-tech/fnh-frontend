import type {
  ActivationLinkPayload,
  ForgotPasswordCredentials,
  LoginCredentials,
  LoginResponse,
  NewPasswordCredentials,
  CandidatePayload,
  ProspectPayload,
  RecruiterPayload,
  RegistrationReponse,
} from '~/ts/types/auth.types'

export const authRepository = ({ $api, $apiV1 } = useNuxtApp()) => ({
  login(loginCredentials: LoginCredentials) {
    const { username, password, skipValidation } = loginCredentials
    const BasicAuth = 'Basic ' + btoa(username + ':' + password)
    return $api<LoginResponse>({
      method: 'POST',
      url: `/login${skipValidation ? '?skipEmailValidation=true' : ''}`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: BasicAuth,
      },
    })
  },
  logOut() {
    return $api({
      method: 'POST',
      url: '/logout',
    })
  },
  resetPassword(resetPasswordPayload: ForgotPasswordCredentials) {
    return $api({
      method: 'POST',
      url: '/resetpassword',
      data: resetPasswordPayload,
    })
  },
  forgotPassword(forgotPasswordCredentials: ForgotPasswordCredentials) {
    return $apiV1({
      method: 'POST',
      url: '/forgotpassword',
      data: forgotPasswordCredentials,
    })
  },
  newPassword(newPasswordCredentials: NewPasswordCredentials) {
    return $apiV1({
      method: 'POST',
      url: '/newpassword' + window.location.search,
      data: newPasswordCredentials,
    })
  },
  registerCandidate(payload: CandidatePayload) {
    return $apiV1<RegistrationReponse>({
      method: 'POST',
      url: '/registration',
      data: payload,
    })
  },
  registerRecruiter(payload: RecruiterPayload) {
    return $apiV1<RegistrationReponse>({
      method: 'POST',
      url: '/registration/recruiter',
      data: payload,
    })
  },
  acceptRegistration(payload: CandidatePayload) {
    return $apiV1({
      method: 'POST',
      url: '/registration/recruiter/accept/registration',
      data: payload,
    })
  },
  requestNewActivationlink(payload: ActivationLinkPayload) {
    return $apiV1({
      method: 'POST',
      url: '/newactivationlink',
      data: payload,
    })
  },
  // Looks like we don't use this anymore but here to keep it documented
  saveProspectInfo(payload: ProspectPayload) {
    return $apiV1({
      method: 'POST',
      url: '/registration/visitors',
      data: payload,
    })
  },
})
