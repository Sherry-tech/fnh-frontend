import type { RouteLocation, RouteLocationNormalized } from 'vue-router'

export const publicRoutes: RouteLocation['name'][] = ['aboutUs', 'signup-resetPassword', 'candidate-profile-id', 'candidate-profiles']

export const isPublicRoute = (to: RouteLocationNormalized) => {
  // Allow routing to public routes for all users
  if (to.path.includes('/public') || publicRoutes.includes(to.name)) return true
  else return false
}
