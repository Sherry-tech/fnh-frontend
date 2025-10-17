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
  updateNamePayload,
  ResetPasswordPayload,
  SettingsPayload,
  SettingsResponse,
  EmailPayload,
  RecArray,
  InviteRegisterPayload,
} from '~/ts/types/auth.types'

export const authRepository = ({ $api, $apiV1, $apiV2 } = useNuxtApp()) => ({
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
  resetPassword(resetPasswordPayload: ResetPasswordPayload) {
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
  updateSettings(settingsPayload: SettingsPayload) {
    return $apiV2({
      method: 'POST',
      url: '/admin/insert/settings',
      data: settingsPayload,
    })
  },
  getSettings() {
    return $apiV2<SettingsResponse>({
      method: 'GET',
      url: '/admin/settings',
    })
  },
  getCompanyInfo(companyName?: string) {
    return $apiV2({
      method: 'GET',
      url: companyName ? `/company/info/ci?companyName=${companyName}` : '/company/info',
    })
  },
  getRecruiterList() {
    return $apiV1<RecArray>({
      method: 'GET',
      url: '/registration/recruiter/list',
    })
  },
  removeUser(email: string) {
    return $apiV1({
      method: 'POST',
      data: { email },
      url: '/registration/recruiter/removeuser',
    })
  },
  pendingList() {
    return $apiV1({
      method: 'GET',
      url: 'registration/recruiter/listpending',
    })
  },
  inviteUser(payload: {
    invite: { email: string; firstName: string; lastName: string; recruiterDepartment: string[] }[]
  }) {
    return $apiV1({
      method: 'POST',
      data: payload,
      url: 'registration/recruiter/invite/multiple',
    })
  },
  newPassword(newPasswordCredentials: NewPasswordCredentials) {
    return $apiV1({
      method: 'POST',
      url: '/newpassword' + window.location.search,
      data: newPasswordCredentials,
    })
  },
  updateName(updateNamePayload: updateNamePayload) {
    return $apiV1({
      method: 'POST',
      url: '/registration/updatename',
      data: updateNamePayload,
    })
  },
  updateCandidateEmail(updateEmailPayload: { email: string }) {
    return $apiV1({
      method: 'POST',
      url: '/registration/candidate/updateemail',
      data: updateEmailPayload,
    })
  },
  updateRecruiterEmail(updateEmailPayload: { email: string }) {
    return $apiV1({
      method: 'POST',
      url: '/registration/recruiter/updateemail',
      data: updateEmailPayload,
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
  inviteRegister(payload: InviteRegisterPayload) {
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
  sendMail(payload: EmailPayload) {
    return $apiV1({
      method: 'POST',
      url: '/sendmail',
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
