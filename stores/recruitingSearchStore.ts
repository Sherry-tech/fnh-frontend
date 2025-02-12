import { isAxiosError } from 'axios'
import { recruitingSearchRepo } from '~/repository/recruitingSearch'
import type { GenericObject } from '~/ts/types/general.types'
import type { CandidateProfile, FavoriteListResponse, SubscriptionDetail } from '~/ts/types/recruitingSearch.types'

export const useRSStrore = defineStore('RSStore', () => {
  const RSRepo = recruitingSearchRepo()
  const noResult = ref<boolean>(false)
  const subscriptionDetail = ref<SubscriptionDetail>()
  const favorites = ref<FavoriteListResponse[]>([])
  const favoriteEmails = ref<string[]>()
  const results = ref<CandidateProfile[] | []>([])
  const totalCount = ref<number>(0)
  const { showError } = useMetruToast()

  const searchCandidates = async (queryObj: GenericObject) => {
    try {
      const { data } = await RSRepo.searchCandidates(queryObj)
      if (data.TotalCount.length && data.SearchedResult.length) {
        results.value = data.SearchedResult
        totalCount.value = data.TotalCount[0].count
      } else noResult.value = true
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const getFavorites = async () => {
    try {
      const { data } = await RSRepo.getFavorites()
      favorites.value = data
      const favList: string[] = []
      data.forEach(list => {
        favList.push(list.candidateEmail)
      })
      favoriteEmails.value = favList
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const performLike = async (email: string) => {
    try {
      await RSRepo.performLike(email)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const performDisLike = async (email: string) => {
    try {
      await RSRepo.performDisLike(email)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const createSubscription = async (data: GenericObject) => {
    try {
      const res = await RSRepo.createSubscription(data)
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
  const updateSubscription = async (data: GenericObject) => {
    try {
      await RSRepo.updateSubscription(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const cancelSubscription = async (data: GenericObject) => {
    try {
      await RSRepo.cancelSubscription(data)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const verifyVoucher = async (data: GenericObject) => {
    try {
      const res = await RSRepo.verifyVoucher(data)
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

  const fetchSubscriptionDetails = async (data: GenericObject) => {
    try {
      const res = await RSRepo.fetchSubscriptionDetail(data)
      subscriptionDetail.value = res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }

  const suspendSubscription = async (data: GenericObject) => {
    try {
      await RSRepo.suspendSubscription(data)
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
    searchCandidates,
    results,
    suspendSubscription,
    fetchSubscriptionDetails,
    verifyVoucher,
    cancelSubscription,
    updateSubscription,
    subscriptionDetail,
    createSubscription,
    favoriteEmails,
    favorites,
    noResult,
    totalCount,
    getFavorites,
    performDisLike,
    performLike,
  }
})
