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

    const getInfo = async () => {
      try {
        const response = await recruiterRepo.getInfo()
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
    }
  },
  {
    persist: true,
  },
)
