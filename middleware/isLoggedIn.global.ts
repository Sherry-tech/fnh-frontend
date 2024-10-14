import { isPublicRoute } from "./isPublicRoute"

type RouteParams = {
  toJS:string
}

export default defineNuxtRouteMiddleware((to) => {
  const { isLoggedIn, isCandidate, isRecruiter } = useAuthStore()
  const params = to.params as unknown as RouteParams;

  // Handle public and auth routes.
  if(isPublicRoute(to)) return
  
  if (!isLoggedIn) {
    // For any route that is not related to signup redirect to login page for logged out user
    if (!to.path.includes('/signup')) {
      return navigateTo('/signup/login')
    }
  }

  // Handle private routes
  if (isLoggedIn) {
    if (to.path.includes('/signup')) {
      return navigateTo('/')
    }
    if(to.path === '/' && isCandidate && params.toJS === 'true'){
      return navigateTo('/jobs')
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
