export default defineNuxtRouteMiddleware((to) => {
  const { isCandidate } = useAuthStore()
  if (!isCandidate) return navigateTo('/')
  if (isCandidate && to.name === 'candidate') return navigateTo('/candidate/dashboard')
})
