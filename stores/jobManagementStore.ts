import { isAxiosError } from 'axios'
import { bookingRepository } from '~/repository/booking'
import { jobManagementRepository } from '~/repository/jobManagement'
import type { Category, CreateProductPayload } from '~/ts/types/booking.types'
import type { Product } from '~/ts/types/jobManagement.types'

const useJobManagementStore = defineStore('jobManagementStore', () => {
  const jobManagement = jobManagementRepository()
  const bookingService = bookingRepository()
  const { showWarning } = useMetruToast()
  const activeList = ref<Product[]>([])
  const categoryList = ref<(Category & { products?: Product[] })[]>([])
  const inactiveList = ref<Product[]>([])
  const expiredList = ref<Product[]>([])
  const archiveList = ref<Product[]>([])

  const getActiveList = async () => {
    try {
      const response = await jobManagement.getActiveList()
      activeList.value = response.data
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getInactiveList = async () => {
    try {
      const response = await jobManagement.getInactiveList()
      inactiveList.value = response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getCategoryList = async (companyId: string) => {
    try {
      const response = await bookingService.getCategoryList(companyId)
      categoryList.value = response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const deleteProduct = async (bookingId: number) => {
    try {
      await bookingService.deleteProduct({ bookingId })
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  // Category names are unique per company regardless of case/surrounding whitespace ("QA" ≡ "qa").
  // `excludeCategoryNo` lets a rename keep its own current name.
  const isCategoryNameTaken = (name: string, excludeCategoryNo?: number) => {
    const normalized = name.trim().toLocaleLowerCase()
    return categoryList.value.some(
      cat => cat.categoryNo !== excludeCategoryNo && cat.categoryName?.trim().toLocaleLowerCase() === normalized,
    )
  }

  const createCategory = async (data: { categoryName: string; companyId: string }) => {
    try {
      const res = await bookingService.createCategory(data)
      return res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const updateCategory = async (data: any) => {
    try {
      const res = await bookingService.updateCategory(data)
      return res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const reorderCategoryProduct = async (data: any) => {
    try {
      await bookingService.reorderCategory(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const createProduct = async (data: CreateProductPayload) => {
    try {
      const res = await bookingService.createProduct(data)
      return res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getExpiredList = async () => {
    try {
      const response = await jobManagement.getExpiredList()
      expiredList.value = response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const getArchiveList = async () => {
    try {
      const response = await jobManagement.getArchiveList()
      archiveList.value = response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  return {
    getActiveList,
    getInactiveList,
    getExpiredList,
    getArchiveList,
    activeList,
    inactiveList,
    expiredList,
    createCategory,
    isCategoryNameTaken,
    createProduct,
    reorderCategoryProduct,
    updateCategory,
    archiveList,
    deleteProduct,
    getCategoryList,
    categoryList,
  }
})

export default useJobManagementStore
