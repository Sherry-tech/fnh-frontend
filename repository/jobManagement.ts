import type { Product } from '~/ts/types/jobManagement.types'

export const jobManagementRepository = ({ $apiV1 } = useNuxtApp()) => ({
  getActiveList() {
    return $apiV1<Product[]>({
      method: 'GET',
      url: '/jobcode/listactiveproduct',
    })
  },
  getInactiveList() {
    return $apiV1<Product[]>({
      method: 'GET',
      url: '/jobcode/listinactive',
    })
  },
  getExpiredList() {
    return $apiV1<Product[]>({
      method: 'GET',
      url: '/jobcode/listexpiredproduct',
    })
  },
  getArchiveList() {
    return $apiV1<Product[]>({
      method: 'GET',
      url: '/jobcode/listarchiveproduct',
    })
  },
})
