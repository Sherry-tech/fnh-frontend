import { isPublicRoute } from './isPublicRoute'

export default defineNuxtRouteMiddleware(to => {
  const { isRecruiter } = useAuthStore()
  // Handle public and auth routes.
  if (isPublicRoute(to)) return
  if (!isRecruiter) return navigateTo('/')
  if (isRecruiter && to.name === 'recruiter') return navigateTo('/recruiter/jobManagement')
})
