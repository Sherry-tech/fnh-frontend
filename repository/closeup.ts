import type { CloseupWatchTime } from '~/ts/types/closeup.types'

export const closeupRepository = ({ $apiV1, $apiV2 } = useNuxtApp()) => ({
  CUDelete(data: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      data: data,
      url: '/closeup/candidate/delete',
    })
  },
  CUUpload(data: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/candidate/upload',
      data: objectToFormData(data),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updateWatchTime(data: Record<string, any>) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/candidate/time/tracking',
      data: data,
    })
  },
  updateCandidateCloseupCount(data: Record<string, any>) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/findbyid?candidate_id=${data.id}&closeup=true`,
    })
  },
  getCloseupWatchTime(email: string) {
    return $apiV2<CloseupWatchTime[]>({
      method: 'GET',
      url: `/closeup/candidate/view/time?candidateEmail=${email}`,
    })
  },
})
