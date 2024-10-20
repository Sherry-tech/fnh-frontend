import type { JobAdDetail, OpenJobsPayload, OpenJobsResponse } from '~/ts/types/job.types'
import type { LSAuthStore } from '~/ts/types/localStorage.types'
import qs from 'qs'

export const jobRepository = ({ $apiV2, $apiV1 } = useNuxtApp()) => ({
  getOpenJobs(payload: OpenJobsPayload) {
    ////// temporary //////
    const ls = localStorage.getItem('authStore')
    const lsJson = jsonParse<LSAuthStore>(ls)
    const candidateEmail = lsJson ? lsJson.userEmail : null
    payload['candidateEmail'] = candidateEmail
    return $apiV2<OpenJobsResponse>({
      method: 'GET',
      url: `/jobad/search/app?${qs.stringify(payload, { skipNulls: true })}`,
    })
  },
  bookmark(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: `/jobad/mark`,
      data: payload,
    })
  },
  removeBookmark(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: `/jobad/mark/remove`,
      data: payload,
    })
  },
  applyToJob(payload: Record<string, any>) {
    return $apiV1({
      method: 'POST',
      url: `/jobcode/findbyid?jobad=1&bookingid=${payload.bookingId}`,
      data: payload,
    })
  },
  getJobAdById(payload: Record<string, any>) {
    return $apiV2<JobAdDetail[]>({
      method: 'GET',
      url: `/jobad/getbybookingid?bookingId=${payload.bookingId}&companyId=${payload.companyId}`,
    })
  },
})
