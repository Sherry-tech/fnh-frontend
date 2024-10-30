import { isAxiosError } from 'axios'
import { closeupRepository } from '~/repository/closeup'
import type { CloseupWatchTime } from '~/ts/types/closeup.types'

export const useCloseupStore = defineStore('closeupStore', () => {
  const closeupRepo = closeupRepository()
  const totalWatchTime = ref<number>(0)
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

  const getWatchTime = async (payload: string) => {
    try {
      const res = await closeupRepo.getCloseupWatchTime(payload)
      totalWatchTime.value = getTotalWatchTime(res.data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const getTotalWatchTime = (watchTime: CloseupWatchTime[] | []) => {
    if (watchTime.length === 0) return 0
    let totalTime = 0
    watchTime.forEach(entry => {
      totalTime += entry.accessDuration
    })
    return +(totalTime / 3600).toFixed(2)
  }

  return {
    upload,
    CUdelete,
    updateWatchTime,
    updateCandidateCloseupCount,
    getWatchTime,
    totalWatchTime,
  }
})
