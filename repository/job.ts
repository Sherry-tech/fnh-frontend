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
  updateGeneralInformation(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: '/jobad/update/generalinformation',
      data: payload,
    })
  },
  createGeneralInformation(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: 'jobad/create/generalinformation',
      data: payload,
    })
  },
  addRecruiter(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: '/jobad/add/recruiter',
      data: payload,
    })
  },
  removeRecruiter(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: '/jobad/remove/recruiter',
      data: payload,
    })
  },
  uploadCompanyImage(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: 'company/upload/image',
      data: objectToFormData(payload),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  uploadThumbnail(payload: Record<string, any>) {
    const { companyId, bookingId } = payload
    delete payload.companyId
    delete payload.bookingId
    return $apiV2({
      method: 'POST',
      url: `jobad/uploadthumbnail?companyId=${companyId}&bookingId=${bookingId}`,
      data: objectToFormData(payload),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  deleteThumbnail(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: `jobad/deletethumbnail?companyId=${payload.companyId}&bookingId=${payload.bookingId}`,
      data: payload,
    })
  },
  deleteImage(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: `company/delete/image?companyImageGallery=${payload.image}`,
      data: payload,
    })
  },
  publish(payload: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: 'jobad/publish',
      data: payload,
    })
  },
})
