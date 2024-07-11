import type { RoutePathSchema } from '@typed-router'

export default defineNuxtRouteMiddleware(to => {
  const { isLoggedIn, isCandidate, isRecruiter } = useAuthStore()

  const publicRoutes: RoutePathSchema[] = ['/aboutUs', '/signup/resetPassword']

  // Handle public and auth routes.
  if (!isLoggedIn) {
    // Allow routing to public routes for all users
    if (to.path.includes('/public') || publicRoutes.includes(to.path as RoutePathSchema)) return
    // For any route that is not related to signup redirect to login page for logged out user
    else if (!to.path.includes('/signup')) {
      return navigateTo('/signup/login')
    }
  }

  // Handle private routes
  if (isLoggedIn) {
    if (to.path.includes('/signup')) {
      return navigateTo('/')
    }
    if (to.path === '/' && isCandidate) {
      return navigateTo('/candidate')
    }
    if (to.path === '/' && isRecruiter) {
      return navigateTo('/recruiter')
    }
    // if (to.path === '/' && isAdmin) {
    //   return navigateTo('/admin')
    // }
  }
})
