import { isAxiosError } from 'axios'
import { jobRepository } from '~/repository/job'
import type { OpenJobsPayload } from '~/ts/types/job.types'

export const useJobStore = defineStore('jobStore', () => {
  const jobRepo = jobRepository()
  const { showError } = useMetruToast()
  const getOpenJobs = async (payload: OpenJobsPayload) => {
    try {
      const response = await jobRepo.getOpenJobs(payload)
      console.log('response: ', response.data)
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
  const bookmark = async (payload: Record<string, any>) => {
    return jobRepo.bookmark(payload)
  }
  const removeBookmark = async (payload: Record<string, any>) => {
    return jobRepo.removeBookmark(payload)
  }
  return {
    getOpenJobs,
    bookmark,
    removeBookmark,
  }
})
