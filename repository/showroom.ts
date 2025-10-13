import type { Showroom, ShowroomPayload } from '~/ts/types/showroom.types'

export const showroomRepository = ({ $api, $apiV1, $apiV2 } = useNuxtApp()) => ({
  getList() {
    return $apiV2<Showroom[]>({
      method: 'GET',
      url: `/profile/candidate/showroom/list`,
    })
  },
  createSR(payload: ShowroomPayload) {
    return $apiV2({
      method: 'GET',
      data: payload,
      url: `profile/candidate/showroom/create/link`,
    })
  },
})
