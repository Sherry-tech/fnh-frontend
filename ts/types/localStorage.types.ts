import type { UserType } from "./general.types"

export type LSAuthStore = {
	isLoggedIn: boolean
	userType: UserType
	verification_token: string
	userEmail: string
}