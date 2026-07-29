// TODO: We might need to refactor this store and create smaller stores.Here are a few links to learn from.
// https://chatgpt.com/share/af75bf57-00cd-4a04-901a-cfabad316be9
// https://pinia.vuejs.org/cookbook/composing-stores.html

import { isAxiosError } from 'axios'
import { candidateRepository } from '~/repository/candidate'
import type {
  AddEducationPayload,
  AddExperiencePayload,
  AddLanguagePayload,
  AddSkillPayload,
  CandidateDetailsByIdResponse,
  CandidateDetailsPrivateResponse,
  CandidateDetailsResponse,
  CandidateInfoResponse,
  CreateDocumentPayload,
  DeleteDocPayload,
  FileDetail,
  PFFiles,
  UpdateCandidateProfilePayload,
} from '~/ts/types/candidate.types'
import { extractCloseupPages } from '~/utils/extractCloseupPages'

export const useCandidateStore = defineStore(
  'candidateStore',
  () => {
    const candidateRepo = candidateRepository()
    const { showWarning } = useMetruToast()
    const candidateInfo = ref<CandidateInfoResponse>()
    const closeupDetails = ref<
      (CandidateDetailsResponse['CandidateCloseUp'][0] & { closeUpEnrollType: string }) | undefined
    >()
    const isCI = ref<boolean>(false)
    const PFFiles = ref<PFFiles[]>([])
    const candidateDetailsById = ref<CandidateDetailsByIdResponse>()
    const closeupPrivateDetails = ref<CandidateDetailsPrivateResponse & { pages: string[] }>()
    const candidateDetails = ref<CandidateDetailsResponse>()
    const closeupCount = ref<number>(0)
    const isLoading = ref<boolean>(false)

    const setLoading = (value: boolean) => (isLoading.value = value)

    const getInfo = async () => {
      try {
        setLoading(true)
        const response = await candidateRepo.getInfo()
        candidateInfo.value = response.data[0]
        setLoading(false)
        return candidateInfo.value
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }
    const setDesignatorStatus = (file: FileDetail) => {
      if (file.updateAction === 'Deleted') return 'missing'
      else if (file.updateAction === 'Uploaded') return 'new'
      if (!file.filePath && file.pfStatus === 'urgent') return 'urgent'
      else if (file.pfStatus === 'not-required') return 'not-required'
      else if (file.pfStatus === 'urgent' && file.filePath) return 'new'
      else if (!file.filePath) return 'missing'
      else return file.pfStatus
    }

    const mapPFDocs = (docs: FileDetail[]) => {
      if (!docs || docs.length === 0) return []
      return docs
        .map(doc => {
          return {
            name: doc.pfTitle,
            slNo: doc.pfSLNo,
            id: doc.pfId,
            status: setDesignatorStatus(doc),
            docUrl: doc.filePath,
            loading: false,
          }
        })
        .sort((a, b) => a.slNo - b.slNo)
    }
    const getDetails = async (options?: { disableLoader?: boolean }) => {
      try {
        if (!options?.disableLoader) setLoading(true)
        const response = await candidateRepo.getDetails()
        const data = response.data[0]

        closeupDetails.value = setCloseupDetails(data)
        closeupCount.value = data.closeUpView
        candidateDetails.value = data
        isCI.value = data.corporateIdentityCandidate

        if (data.corporateIdentityCandidate) {
          PFFiles.value = mapPFDocs(data.CanProgressFlow[0]?.fileDetails)
        }
        setLoading(false)

        return data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const setCloseupDetails = (
      candidateDetails: CandidateDetailsResponse,
    ): CandidateDetailsResponse['CandidateCloseUp'][0] & { closeUpEnrollType: string } => {
      const details = candidateDetails.CandidateCloseUp[0]
      return { ...details, closeUpEnrollType: candidateDetails.closeUpEnrollType }
    }

    const getDetailsById = async (candidate_id: string, PF?: boolean) => {
      try {
        setLoading(true)
        const response = await candidateRepo.getDetailsById(candidate_id, PF)
        setLoading(false)
        const data = response.data[0]
        candidateDetailsById.value = data
        if (data.corporateIdentityCandidate) {
          PFFiles.value = mapPFDocs(data.CanProgressFlow[0]?.fileDetails)
        }
        return response.data[0]
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const getDetailsByIdPrivate = async (candidate_id: string) => {
      try {
        const response = await candidateRepo.getDetailsByIdPrivate(candidate_id)
        closeupPrivateDetails.value = {
          ...response.data[0],
          pages: extractCloseupPages(response.data[0].CloseupPages[0]),
        }
        return closeupPrivateDetails
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const createProfile = async (payload: UpdateCandidateProfilePayload) => {
      try {
        await candidateRepo.createProfile(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateProfile = async (payload: UpdateCandidateProfilePayload) => {
      try {
        // CI candidates implicitly grant their tenant's recruiters edit rights (same rule as
        // v1's `createProfileData`, candidate-box.component.vue:995). The flag defaults to false
        // server-side and this endpoint is its only writer, so without this every recruiter edit
        // 403s with "…or recruiter editing not enabled". Applied here rather than at the four
        // updateProfile call sites so no future one can forget it.
        const isCICandidate = candidateDetails.value?.corporateIdentityCandidate
        await candidateRepo.updateProfile(isCICandidate ? { ...payload, recruiterEdit: true } : payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateProfileByRec = async (payload: UpdateCandidateProfilePayload) => {
      try {
        await candidateRepo.updateProfileByRec(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const addExperience = async (payload: AddExperiencePayload) => {
      try {
        await candidateRepo.addExperience(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateExperience = async (payload: AddExperiencePayload) => {
      try {
        await candidateRepo.updateExperience(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteExperience = async (experience_id: string) => {
      try {
        await candidateRepo.deleteExperienceById(experience_id)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const addEducation = async (payload: AddEducationPayload) => {
      try {
        await candidateRepo.addEducation(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateEducation = async (payload: AddEducationPayload) => {
      try {
        await candidateRepo.updateEducation(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteEducation = async (education_id: string) => {
      try {
        await candidateRepo.deleteEducationById(education_id)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const addLanguage = async (payload: AddLanguagePayload) => {
      try {
        await candidateRepo.addLanguage(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateLanguage = async (payload: AddLanguagePayload) => {
      try {
        await candidateRepo.updateLanguage(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteLanguage = async (data: { id: string; candidateEmail?: string }) => {
      try {
        await candidateRepo.deleteLanguageById(data)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const addSkill = async (payload: AddSkillPayload) => {
      try {
        await candidateRepo.addSkill(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteSkill = async (data: { skillId: string; candidateEmail?: string }) => {
      try {
        await candidateRepo.deleteSkillById(data)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const createDoc = async (payload: CreateDocumentPayload) => {
      try {
        await candidateRepo.createDoc(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const updateDoc = async (payload: CreateDocumentPayload) => {
      try {
        await candidateRepo.updateDoc(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteDoc = async (payload: DeleteDocPayload) => {
      try {
        await candidateRepo.deleteDoc(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteProfilePicture = async () => {
      try {
        await candidateRepo.deleteProfilePicture()
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const deleteProfileVideo = async () => {
      try {
        await candidateRepo.deleteProfileVideo()
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showWarning({ message })
          throw e
        }
      }
    }

    const getCandidateInterviewVideo = async (video_id: string) => {
      try {
        const response = await candidateRepo.getCandidateInterviewVideo(video_id)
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

    return {
      candidateInfo,
      candidateDetails,
      isLoading,
      getInfo,
      getDetails,
      closeupDetails,
      isCI,
      PFFiles,
      closeupPrivateDetails,
      getDetailsById,
      createProfile,
      updateProfileByRec,
      updateProfile,
      addExperience,
      candidateDetailsById,
      updateExperience,
      deleteExperience,
      addEducation,
      updateEducation,
      deleteEducation,
      addLanguage,
      updateLanguage,
      deleteLanguage,
      addSkill,
      deleteSkill,
      createDoc,
      getDetailsByIdPrivate,
      updateDoc,
      closeupCount,
      deleteDoc,
      deleteProfilePicture,
      deleteProfileVideo,
      getCandidateInterviewVideo,
    }
  },
  { persist: { paths: ['candidateDetails'] } },
)
