import type { GenericObject } from '~/ts/types/general.types'
import type { FavoriteListResponse, SearchResponse } from '~/ts/types/recruitingSearch.types'
import qs from 'qs'

export const recruitingSearchRepo = ({ $apiV2, $apiV1, $api } = useNuxtApp()) => ({
  searchCandidates(queryObj: GenericObject) {
    return $apiV1<SearchResponse>({
      method: 'GET',
      url: `/profile/candidate/recruitingsearch?${qs.stringify(queryObj)}`,
    })
  },
  performLike(email: string) {
    return $apiV1({
      method: 'POST',
      url: '/profile/candidate/recruitingsearch/favorite/add',
      data: { candidateEmail: email },
    })
  },
  performDisLike(email: string) {
    return $apiV1({
      method: 'POST',
      url: '/profile/candidate/recruitingsearch/favorite/remove',
      data: { candidateEmail: email },
    })
  },
  createSubscription(data: GenericObject) {
    return $api<GenericObject>({
      method: 'POST',
      url: '/rs/subscription/create',
      data: data,
    })
  },
  updateSubscription(data: GenericObject) {
    return $api({
      method: 'POST',
      url: `/rs/subscription/update/status`,
      data: data,
    })
  },
  cancelSubscription(data: GenericObject) {
    return $api({
      method: 'POST',
      url: `/rs/subscription/cancel`,
      data: data,
    })
  },
  suspendSubscription(data: GenericObject) {
    return $api({
      method: 'POST',
      url: `/rs/subscription/suspend`,
      data: data,
    })
  },
  verifyVoucher(data: GenericObject) {
    return $api<GenericObject>({
      method: 'GET',
      url: `/rs/subscription/voucher?voucherNo=${data.voucherNo}`,
    })
  },
  fetchSubscriptionDetail(data: GenericObject) {
    return $api({
      method: 'POST',
      url: `/rs/subscription/details?subscriptionId=${data.subscriptionId}`,
      data: data,
    })
  },
  getFavorites() {
    return $apiV1<FavoriteListResponse[]>({
      method: 'GET',
      url: '/profile/candidate/recruitingsearch/favorite/list',
    })
  },
})
