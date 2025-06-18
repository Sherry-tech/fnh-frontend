import { isAxiosError } from 'axios'
import { jobManagementRepository } from '~/repository/jobManagement'
import type { Product } from '~/ts/types/jobManagement.types'

const useJobManagementStore = defineStore('jobManagementStore', () => {
  const jobManagement = jobManagementRepository()
  const { showWarning } = useMetruToast()
  const activeList = ref<Product[]>([])
  const inactiveList = ref<Product[]>([])
  const expiredList = ref<Product[]>([])
  const archiveList = ref<Product[]>([])

  const getActiveList = async () => {
    try {
      const response = await jobManagement.getActiveList()
      activeList.value = response.data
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
    archiveList,
  }
})

export default useJobManagementStore
