import { isAxiosError } from 'axios'
import { closeupRepository } from '~/repository/closeup'
import type { BillingInfo, CartInfo, CloseupWatchTime, PaypalResource } from '~/ts/types/closeup.types'

export const useCloseupStore = defineStore(
  'closeupStore',
  () => {
    const closeupRepo = closeupRepository()
    const totalWatchTime = ref<number>(0)
    const paypalResource = ref<PaypalResource | undefined>()
    const paypalBiliingInfo = ref<Record<string, any> | undefined>()
    const billingInfo = ref<BillingInfo | undefined>()
    const cartInfo = ref<CartInfo | undefined>()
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

    const createPaypalResource = async (payload: Record<string, any>) => {
      try {
        const res = await closeupRepo.createPayPalResource(payload)
        paypalResource.value = res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const executePaypalPayment = async (payload: Record<string, any>) => {
      try {
        const res = await closeupRepo.executePaypalPayment(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updatePaypalPayment = async (payload: Record<string, any>) => {
      try {
        const res = await closeupRepo.updatePaypalPayment(payload)
        paypalBiliingInfo.value = res.data
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const verifyVoucher = async (code: string) => {
      try {
        const res = await closeupRepo.verifyVoucher(code)
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const saveBillingInfo = (info: BillingInfo) => {
      billingInfo.value = info
    }

    const saveCartInfo = (info: CartInfo) => {
      cartInfo.value = info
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
      createPaypalResource,
      updatePaypalPayment,
      verifyVoucher,
      saveBillingInfo,
      paypalResource,
      billingInfo,
      cartInfo,
      executePaypalPayment,
      saveCartInfo,
    }
  },
  { persist: { paths: ['billingInfo', 'paypalResource'] } },
)
