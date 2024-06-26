export type LoginCredentials = {
  username: string
  password: string
  skipValidation: boolean
}

export type LoginResponse = { verification_token: string; userType: string }

export type ForgotPasswordCredentials = {
  email: string
}

export type NewPasswordCredentials = {
  password: string
}