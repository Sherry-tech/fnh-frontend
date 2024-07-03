export default defineNuxtRouteMiddleware((to, from) => {
  const { isRecruiter } = useAuthStore()
  if (!isRecruiter) return navigateTo('/')
  if (isRecruiter && to.name === 'recruiter') return navigateTo('/recruiter/dashboard')
})
