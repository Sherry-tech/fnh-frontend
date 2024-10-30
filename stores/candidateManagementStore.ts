import { candidateManagementRepository } from '~/repository/candidateManagement'
import type { SharedCandidatesResponse } from '~/ts/types/candidateManagement.types'

export const useCandidateManagementStore = defineStore('candidateManagementStore', () => {
  const candidateManagement = candidateManagementRepository()

  const sharedCandidatesList = ref<SharedCandidatesResponse>()
  const [isLoading, setLoading] = useToggle()

  const getSharedCandidates = async (email: string, bookingId: string) => {
    try {
      setLoading(true)
      const response = await candidateManagement.getSharedCandidates(email, bookingId)
      sharedCandidatesList.value = response.data
      setLoading(false)
      return sharedCandidatesList
    } catch (error) {
      console.error(error)
    }
  }

  return { isLoading, sharedCandidatesList, getSharedCandidates }
})
