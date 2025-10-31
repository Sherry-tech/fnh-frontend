import type { AxiosResponse } from 'axios'
import type { Plan } from '~/ts/types/product.type'

export const productsRepository = ({ $api } = useNuxtApp()) => ({
  getPlans(): Promise<AxiosResponse<Plan[]>> {
    return $api({
      method: 'GET',
      url: 'rs/subscription/plan/list',
    })
  },
  createSubscription(data: any) {
    return $api({
      method: 'POST',
      url: 'rs/subscription/create',
      data: data,
    })
  },
  updateSubscription(data: any) {
    return $api({
      method: 'POST',
      url: 'rs/subscription/update/status',
      data: data,
    })
  },
  cancelSubscription(data: any) {
    return $api({
      method: 'POST',
      url: 'rs/subscription/cancel',
      data: { subscriptionId: data },
    })
  },
  subscriptionInfo(id: string) {
    return $api({
      method: 'GET',
      url: `rs/subscription/details?subscriptionId=${id}`,
    })
  },
})
