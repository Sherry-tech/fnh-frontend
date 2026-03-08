import { isAxiosError } from 'axios'
import { recruiterRepository } from '~/repository/recruiter'
import type { ImapPayload, RecruiterInfo, SmtpPayload } from '~/ts/types/recruiter.types'

export const useRecruiterStore = defineStore(
  'recruiterStore',
  () => {
    const recruiterRepo = recruiterRepository()
    const authStore = useAuthStore()
    const recruiterInfo = ref<RecruiterInfo | null>(null)
    const { showError } = useMetruToast()
    const smtpConfig = ref<SmtpPayload>()
    const imapConfig = ref<ImapPayload>()
    const isCI = ref<boolean>(false)
    const isLoading = ref<boolean>(false)

    const setLoading = (value: boolean) => (isLoading.value = value)

    const updateCompanyInfo = async (payload: Record<string, any>) => {
      try {
        await recruiterRepo.updateCompanyInfo(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateCompanyLogo = async (payload: FormData | Record<string, any>) => {
      try {
        const data = objectToFormData(payload)
        const res = await recruiterRepo.updateCompanyLogo(data)
        const companyInfo = authStore.companyInfo
        await authStore.getCompanyInfo(companyInfo?.corporateIdentityStyle ? companyInfo.compName : undefined)
        return res
      } catch (e) {
        setLoading(false)
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateProfilePic = async (payload: FormData | Record<string, any>, remove: boolean = false) => {
      try {
        const data = objectToFormData(payload)
        const res = await recruiterRepo.updateProfilePic(data, remove)
        getInfo()
        return res
      } catch (e) {
        setLoading(false)
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const deleteCompanyLogo = async () => {
      try {
        const res = await recruiterRepo.deleteCompanyLogo()
        const companyInfo = authStore.companyInfo
        await authStore.getCompanyInfo(companyInfo?.corporateIdentityStyle ? companyInfo.compName : undefined)
        return res
      } catch (e) {
        setLoading(false)
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateSmtp = async (payload: SmtpPayload) => {
      try {
        await recruiterRepo.updateSmtp(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateImap = async (payload: ImapPayload) => {
      try {
        await recruiterRepo.updateImap(payload)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const getSmtp = async () => {
      try {
        const res = await recruiterRepo.getSmtp()
        smtpConfig.value = res.data
      } catch (e) {
        if (isAxiosError(e)) {
          if (e.response?.status === 404) throw e
          const message = e?.response?.data
          console.error(message)
          showError({ message })
        }
      }
    }
    const getCandidateDetailsById = async (data: { id: string; booking_id: string }) => {
      try {
        const res = await recruiterRepo.getCandidateDetailsById({ id: data.id, booking_id: data.booking_id })
        return res.data
      } catch (e) {
        if (isAxiosError(e)) {
          console.log('code', e.response?.status)
          if (e.response?.status === 404) throw e
          const message = e?.response?.data
          console.error(message)
          showError({ message })
        }
      }
    }

    const getImap = async () => {
      try {
        const res = await recruiterRepo.getImap()
        imapConfig.value = res.data
      } catch (e) {
        if (isAxiosError(e)) {
          console.log('code', e.response?.status)
          if (e.response?.status === 404) throw e
          const message = e?.response?.data
          console.error(message)
          showError({ message })
        }
      }
    }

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
      updateCompanyLogo,
      deleteCompanyLogo,
      getInfo,
      isCI,
      updateProfilePic,
      getCandidateDetailsById,
      smtpConfig,
      imapConfig,
      updateImap,
      updateSmtp,
      getImap,
      getSmtp,
      updateCompanyInfo,
      isLoading,
    }
  },
  {
    persist: true,
  },
)
