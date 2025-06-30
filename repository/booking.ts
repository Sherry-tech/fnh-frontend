import type { AxiosResponse } from 'axios'
import type { Category, CreateProductPayload } from '~/ts/types/booking.types'
import type { Product } from '~/ts/types/jobManagement.types'

export const bookingRepository = ({ $apiV1 } = useNuxtApp()) => ({
  getCategoryList(companyId: string) {
    return $apiV1({
      method: 'GET',
      url: `/admin/booking/list/category?companyId=${companyId}`,
    })
  },

  createProduct(data: CreateProductPayload) {
    console.log('data', data)
    return $apiV1<Product[]>({
      method: 'POST',
      url: '/admin/booking/create/product',
      data,
    })
  },

  createCategory(data: { categoryName: string; companyId: string }) {
    return $apiV1<Category[]>({
      method: 'POST',
      url: '/admin/booking/create/category',
      data,
    })
  },

  updateCategory(data: any) {
    return $apiV1({
      method: 'POST',
      url: '/admin/booking/update/category',
      data,
    })
  },

  reorderCategory(data: any) {
    return $apiV1({
      method: 'POST',
      url: '/admin/booking/reorder/category',
      data,
    })
  },

  deleteProduct(data: any) {
    return $apiV1({
      method: 'POST',
      url: '/jobcode/delete/product',
      data,
    })
  },
})
