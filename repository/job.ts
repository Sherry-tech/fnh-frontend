import type { JobAdDetail, OpenJobsPayload, OpenJobsResponse } from '~/ts/types/job.types'
import type { LSAuthStore } from '~/ts/types/localStorage.types'

export const jobRepository = ({ $apiV2 } = useNuxtApp()) => ({
  getOpenJobs({ count, page }: OpenJobsPayload) {
    ////// temporary //////
    const ls = localStorage.getItem('authStore')
    const lsJson = jsonParse<LSAuthStore>(ls)
    const candidateEmail = lsJson ? lsJson.userEmail : null
    return $apiV2<OpenJobsResponse>({
      method: 'GET',
      url: `/jobad/search/app?count=${count}&page=${page}&candidateEmail=${candidateEmail ?? ''}`,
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
    return $apiV2({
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
