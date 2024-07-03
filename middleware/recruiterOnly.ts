export default defineNuxtRouteMiddleware((to) => {
  const { isRecruiter } = useAuthStore()
  if (!isRecruiter) return navigateTo('/')
  if (isRecruiter && to.name === 'recruiter') return navigateTo('/recruiter/dashboard')
})
