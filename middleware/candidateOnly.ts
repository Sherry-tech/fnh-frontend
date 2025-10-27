import { isPublicRoute } from './isPublicRoute'

export default defineNuxtRouteMiddleware(to => {
  const { isCandidate } = useAuthStore()
  // Handle public and auth routes.
  if (isPublicRoute(to)) return
  if (!isCandidate && to.path.includes('/candidate/dossier')) return
  if (!isCandidate) return navigateTo('/')
  if (isCandidate && to.name === 'candidate') return navigateTo('/candidate/dashboard')
})
