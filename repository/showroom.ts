import type { BookingPayload, RequestAccessPayload, Showroom, ShowroomPayload } from '~/ts/types/showroom.types'

export const showroomRepository = ({ $api, $apiV1, $apiV2 } = useNuxtApp()) => ({
  getList() {
    return $apiV2<Showroom[]>({
      method: 'GET',
      url: `/profile/candidate/showroom/list`,
    })
  },
  createSR(payload: ShowroomPayload) {
    return $apiV2({
      method: 'POST',
      data: payload,
      url: `profile/candidate/showroom/create/link`,
    })
  },
  removeSR(payload: { id: string }) {
    return $apiV2({
      method: 'GET',
      data: payload,
      url: `/profile/candidate/showroom/candidate/list?notRequired=1&targetEmail=&id=${payload.id}`,
    })
  },
  getSRInfo(payload: { id: string; targetEmail?: string }) {
    return $apiV2({
      method: 'GET',
      data: payload,
      url: `/profile/candidate/showroom/candidate/list?id=${payload.id}${`&targetEmail=${payload.targetEmail || ''}`}`,
    })
  },
  bookCandidate(payload: BookingPayload) {
    return $apiV2({
      method: 'POST',
      data: payload,
      url: `profile/candidate/showroom/candidate/booking`,
    })
  },
  RequestCandidates(payload: RequestAccessPayload) {
    return $apiV2({
      method: 'POST',
      data: payload,
      url: `profile/candidate/showroom/request/privatelink`,
    })
  },
})
