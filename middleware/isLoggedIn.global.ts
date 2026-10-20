import { isPublicRoute } from './isPublicRoute'

export default defineNuxtRouteMiddleware(to => {
  const { isLoggedIn, isCandidate, isRecruiter, isAdmin } = useAuthStore()

  // Handle public and auth routes.
  if (isPublicRoute(to)) return

  if (!isLoggedIn) {
    // Redirect bare /signup or /<companyName>/signup to .../signup/login, preserving query
    if (to.path.endsWith('/signup')) {
      return navigateTo({ path: `${to.path}/login`, query: to.query })
    }
    // For any route that is not related to signup redirect to login page for logged out user,
    // remembering the page so the login can return to it (e.g. links in e-mails)
    if (!to.path.includes('/signup')) {
      return navigateTo({
        path: '/signup/login',
        query: to.fullPath === '/' ? {} : { redirect: to.fullPath },
      })
    }
  }

  // Handle private routes
  if (isLoggedIn) {
    if (to.path.includes('/messages')) {
      isCandidate ? setPageLayout('candidate-layout') : setPageLayout('recruiter-layout')
    }
    if (to.path.includes('/signup')) {
      return navigateTo('/')
    }
    if (to.path === '/' && isCandidate && to.query.toJS === 'true') {
      return navigateTo('/jobs')
    }
    if (to.path === '/' && isCandidate && to.query.closeup_purchase === 'true') {
      return navigateTo('/candidate/closeupShop/closeupBasic')
    }
    if (to.path === '/' && isCandidate) {
      return navigateTo('/candidate')
    }
    if (to.path === '/' && isRecruiter && to.query.product_purchase) {
      return navigateTo('/recruiter/products?product_purchase=' + to.query.product_purchase)
    }
    if (to.path === '/' && isRecruiter) {
      return navigateTo('/recruiter')
    }
    if (to.path === '/' && isAdmin) {
      return navigateTo('/admin')
    }
  }
})
