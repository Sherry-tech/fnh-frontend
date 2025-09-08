import { isAxiosError } from 'axios'
import { closeupRepository } from '~/repository/closeup'
import { recruiterRepository } from '~/repository/recruiter'
import type { CloseupWatchTime } from '~/ts/types/closeup.types'
import type { RecruiterInfo } from '~/ts/types/recruiter.types'

export const useRecruiterStore = defineStore(
  'recruiterStore',
  () => {
    const recruiterRepo = recruiterRepository()
    const recruiterInfo = ref<RecruiterInfo | null>(null)
    const { showError } = useMetruToast()
    const isCI = ref<boolean>(false)
    const isLoading = ref<boolean>(false)

    const setLoading = (value: boolean) => (isLoading.value = value)

    const getInfo = async () => {
      try {
        setLoading(true)
        const response = await recruiterRepo.getInfo()
        setLoading(false)
        recruiterInfo.value = response.data
        isCI.value = recruiterInfo.value.corporateInfo.corporateIdentityStyle
        return response.data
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
      recruiterInfo,
      getInfo,
      isCI,
      isLoading,
    }
  },
  {
    persist: true,
  },
)
