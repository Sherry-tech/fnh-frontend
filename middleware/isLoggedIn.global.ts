export default defineNuxtRouteMiddleware((to, from) => {
  const auth = useAuthStore()
  if (auth.isLoggedIn) {
    if(to.path === '/signup' || to.path === '/signup/login') {
      return navigateTo('/')
    }
  } else if (to.path === '/signup' || to.path === '/') {
    return navigateTo('/signup/login')
  }
})