import { isAxiosError } from 'axios'
import { closeupRepository } from '~/repository/closeup'

export const useCloseupStore = defineStore('closeupStore', () => {
  const closeupRepo = closeupRepository()

  const upload = async (payload: Record<string, any>) => {
    try {
      const response = await closeupRepo.CUUpload(payload)
      return response.data[0]
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const CUdelete = async (payload: Record<string, any>) => {
    try {
      const response = await closeupRepo.CUDelete(payload)
      return response.data[0]
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const updateWatchTime = async (payload: Record<string, any>) => {
    try {
      await closeupRepo.updateWatchTime(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const updateCandidateCloseupCount = async (payload: Record<string, any>) => {
    try {
      await closeupRepo.updateCandidateCloseupCount(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  return {
    upload,
    CUdelete,
    updateWatchTime,
    updateCandidateCloseupCount,
  }
})
