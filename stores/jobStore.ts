import { isAxiosError } from 'axios'
import { jobRepository } from '~/repository/job'
import type { GenericObject } from '~/ts/types/general.types'
import type { AppliedJob, OpenJobsPayload, SearchResult } from '~/ts/types/job.types'

export const useJobStore = defineStore('jobStore', () => {
  const jobRepo = jobRepository()
  const jobsCount = ref<number>(0)
  const jobResults = ref<SearchResult[]>([])
  const markedJobs = ref<AppliedJob[]>([])
  const appliedJobs = ref<AppliedJob[]>([])
  const { showWarning } = useMetruToast()

  const getOpenJobs = async (payload: OpenJobsPayload) => {
    try {
      const response = await jobRepo.getOpenJobs(payload)
      const allJobs = response.data
      console.log('STORE JOBS: ', allJobs)
      jobsCount.value = allJobs.Count[0]?.count || 0
      jobResults.value = [...allJobs.SearchResult]
      markedJobs.value = allJobs.Marked
      appliedJobs.value = allJobs.Applied
      return response.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const applyToJob = async (payload: GenericObject) => {
    try {
      await jobRepo.applyToJob(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const getJobAdById = async (payload: GenericObject) => {
    try {
      const res = await jobRepo.getJobAdById(payload)
      return res.data[0]
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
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
    applyToJob,
    jobsCount,
    jobResults,
    appliedJobs,
    markedJobs,
    getJobAdById,
  }
})
