import type { Product } from '~/ts/types/jobManagement.types'

export const jobManagementRepository = ({ $api } = useNuxtApp()) => ({
  getActiveList() {
    return $api<Product[]>({
      method: 'GET',
      url: '/jobcode/listactiveproduct',
    })
  },
  getInactiveList() {
    return $api<Product[]>({
      method: 'GET',
      url: '/jobcode/listinactive',
    })
  },
  getExpiredList() {
    return $api<Product[]>({
      method: 'GET',
      url: '/jobcode/listexpiredproduct',
    })
  },
  getArchiveList() {
    return $api<Product[]>({
      method: 'GET',
      url: '/jobcode/listarchiveproduct',
    })
  },
})
