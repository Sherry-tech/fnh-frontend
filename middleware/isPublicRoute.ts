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
  const videoInterviewRegex =
    /\/job-interview\/[a-fA-F0-9]{24}\/[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}\/?$/
  if (videoInterviewRegex.test(to.path)) {
    const pathSegments = to.path.split('/')
    const uniqueId = pathSegments[3]
    const jcId = pathSegments[2]
    window.location.href = `/job-interview/${jcId}?uniqueId=${uniqueId}`
    return true
  }
  // Allow routing to public routes for all users
  if (to.path.includes('/public') || publicRoutes.includes(to.name)) {
    if (to.name === 'jobs' || to.name === 'job-bookingId-companyId' || to.name === 'candidate-profile-id') {
      if (!isLoggedIn) {
        setPageLayout('default')
      } else if (isCandidate) {
        setPageLayout('candidate-layout')
      } else setPageLayout('recruiter-layout')
    }

    return true
  } else return false
}
