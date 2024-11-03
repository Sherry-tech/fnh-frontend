import { isAxiosError } from 'axios'
import { recruitingSearchRepo } from '~/repository/recruitingSearch'
import type { GenericObject } from '~/ts/types/general.types'

export const useRSStrore = defineStore('RSStore', () => {
  const RSRepo = recruitingSearchRepo()
  const searchCandidates = async (queryObj: GenericObject) => {
    try {
      await RSRepo.searchCandidates(queryObj)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showError({ message })
        throw e
      }
    }
  }
})
