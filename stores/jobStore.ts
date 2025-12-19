import { isAxiosError } from 'axios'
import { jobRepository } from '~/repository/job'
import type { GenericObject } from '~/ts/types/general.types'
import type { AppliedJob, JobAdDetail, OpenJobsPayload, SearchResult } from '~/ts/types/job.types'

export const useJobStore = defineStore('jobStore', () => {
  const jobRepo = jobRepository()
  const authStore = useAuthStore()
  const jobsCount = ref<number>(0)
  const jobResults = ref<SearchResult[]>([])
  const markedJobs = ref<AppliedJob[]>([])
  const jobAdDetail = ref<JobAdDetail['JobAd'][0] | undefined>(undefined)
  const companyDetails = ref<JobAdDetail['JobAd'][0]['companyProfile'][0] | undefined>(undefined)
  const appliedJobs = ref<AppliedJob[]>([])
  const { showWarning } = useMetruToast()

  const getOpenJobs = async (payload: OpenJobsPayload) => {
    try {
      if (authStore.isCandidate) {
        payload.candidateEmail = authStore.userEmail
      }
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
  const uploadCompanyImage = async (payload: GenericObject) => {
    try {
      await jobRepo.uploadCompanyImage(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const uploadThumbnail = async (payload: GenericObject) => {
    try {
      const res = await jobRepo.uploadThumbnail(payload)
      return res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const removeThumbnail = async (payload: GenericObject) => {
    try {
      await jobRepo.deleteThumbnail(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const deleteImage = async (payload: GenericObject) => {
    try {
      await jobRepo.deleteImage(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const addRecruiter = async (payload: GenericObject) => {
    try {
      await jobRepo.addRecruiter(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const removeRecruiter = async (payload: GenericObject) => {
    try {
      await jobRepo.removeRecruiter(payload)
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
      jobAdDetail.value = res.data[0]?.JobAd[0]
      companyDetails.value = jobAdDetail.value?.companyProfile[0]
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
  const publish = async (payload: GenericObject) => {
    try {
      await jobRepo.publish(payload)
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
  const updateGeneralInformation = async (payload: GenericObject) => {
    try {
      await jobRepo.updateGeneralInformation(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  const createGeneralInformation = async (payload: GenericObject) => {
    try {
      await jobRepo.createGeneralInformation(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }
  return {
    getOpenJobs,
    updateGeneralInformation,
    bookmark,
    removeBookmark,
    applyToJob,
    addRecruiter,
    uploadCompanyImage,
    removeRecruiter,
    jobsCount,
    createGeneralInformation,
    deleteImage,
    jobResults,
    uploadThumbnail,
    publish,
    removeThumbnail,
    jobAdDetail,
    companyDetails,
    appliedJobs,
    markedJobs,
    getJobAdById,
  }
})
