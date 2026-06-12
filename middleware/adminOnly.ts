export default defineNuxtRouteMiddleware(to => {
  const { isAdmin } = useAuthStore()
  if (!isAdmin) return navigateTo('/')
  if (isAdmin && to.name === 'admin') return navigateTo('/admin/users')
})
