import { isAxiosError } from "axios"
import { candidateRepository } from "~/repository/candidate"

export const useCandidateStore = defineStore(
  'candidateStore',
  () => {
    const candidateRepo = candidateRepository()
    const { showError } = useMetruToast()

    const getInfo = async () => {
      try {
        const response = await candidateRepo.getInfo()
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

    const getDetails = async () => {
      try {
        const response = await candidateRepo.getDetails()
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

    return {
      getInfo,
      getDetails
    }
  }
)