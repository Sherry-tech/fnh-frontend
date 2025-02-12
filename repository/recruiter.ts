import type { RecruiterInfo } from '~/ts/types/recruiter.types'

export const recruiterRepository = ({ $apiV1, $apiV2 } = useNuxtApp()) => ({
  getInfo() {
    return $apiV1<RecruiterInfo>({
      method: 'GET',
      url: 'registration/recruiter/info',
    })
  },
})
