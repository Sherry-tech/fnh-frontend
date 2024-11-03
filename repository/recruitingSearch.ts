import type { GenericObject } from '~/ts/types/general.types'
import type { SearchResponse } from '~/ts/types/recruitingSearch.types'
import qs from 'qs'

export const recruitingSearchRepo = ({ $apiV2, $apiV1 } = useNuxtApp()) => ({
  searchCandidates(queryObj: GenericObject) {
    return $apiV1<SearchResponse>({
      method: 'GET',
      url: `/profile/candidate/recruitingsearch?${qs.stringify(queryObj)}`,
    })
  },
})
