import type { RouteLocation, RouteLocationNormalized } from 'vue-router'

export const publicRoutes: RouteLocation['name'][] = [
  'aboutUs',
  'companyName-signup-new-password',
  'companyName-signup-invite',
  'candidate-profile-id',
  'viewShowroom',
  'candidate-profiles',
  'jobs',
  'job-bookingId-companyId',
  'job-interview-id',
  'video-interview-id',
  'video-interview-id-cameraSetup',
  'video-interview-id-onboarding',
  'video-interview-id-questions',
  'video-interview-id-trimming',
  'video-interview-id-upload',
  'video-interview-id-signupVI',
  'video-interview-id-completed',
  'closeup-id',
  'recruiter-businessProfilePublic-id',
]

export const isPublicRoute = (to: RouteLocationNormalized) => {
  const { isLoggedIn, isCandidate, isRecruiter } = useAuthStore()
  // Allow routing to public routes for all users
  if (to.path.includes('/public') || publicRoutes.includes(to.name)) {
    if (to.name === 'jobs' || to.name === 'job-bookingId-companyId') {
      if (!isLoggedIn) {
        setPageLayout('default')
      } else if (isCandidate) {
        setPageLayout('candidate-layout')
      } else setPageLayout('recruiter-layout')
    }
    return true
  } else return false
}
