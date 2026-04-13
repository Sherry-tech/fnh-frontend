import { isAxiosError } from 'axios'
import { businessProfileRepository } from '~/repository/businessProfile'
import type {
  Benefit,
  BPInside,
  BPSocial,
  BpTeam,
  BusinessProfile,
  BusinessProfilePublic,
  CreateBenefitPayload,
  CreateKpiPayload,
  CreateSocialPayload,
  Kpi,
  SelectedBenefit,
  UpdateBenefitPayload,
  UpdateKpiPayload,
  UpdateTeamPayload,
} from '~/ts/types/businessProfile.types'

export const useBusinessProfileStore = defineStore(
  'businessProfileStore',
  () => {
    const businessProfileRepo = businessProfileRepository()
    const businessProfileInfo = ref<BusinessProfile>()
    const businessProfilePublic = ref<BusinessProfilePublic>()
    const allBenefits = ref<Benefit[]>([])
    const selectedBenefits = ref<SelectedBenefit[]>()
    const team = ref<BpTeam[]>()
    const kpis = ref<Kpi[]>()
    const socials = ref<BPSocial[]>()
    const inside = ref<BPInside[]>()
    const { showError } = useMetruToast()

    const getPublicProfile = async (companyId: string, noAuth = false) => {
      console.log('noAuth: ', noAuth)
      try {
        const response = await businessProfileRepo.getPublicProfile({ companyId, noAuth })
        businessProfilePublic.value = response.data[0]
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

    const getProfile = async () => {
      try {
        const response = await businessProfileRepo.getProfile()
        businessProfileInfo.value = response.data[0]
        if (businessProfileInfo.value) {
          kpis.value = businessProfileInfo.value.BPKpi || []
          selectedBenefits.value = businessProfileInfo.value.BPBenefits || []
          team.value = businessProfileInfo.value.BpTeams || []
          socials.value = businessProfileInfo.value.BPSocial || []
          inside.value = businessProfileInfo.value.BPInside || []
        }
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

    const generateAboutus = async (url: string) => {
      try {
        const response = await businessProfileRepo.generateAboutus({ url })
        businessProfileInfo.value = {
          ...(businessProfileInfo.value ?? ({} as BusinessProfile)),
          aboutUs: response.data.about_us,
        }
        return response.data.about_us
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const createProfile = async (data: { aboutUs: string }) => {
      try {
        const response = await businessProfileRepo.createProfile(data)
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

    const updateProfile = async (data: {
      published: boolean
      deleteBanner?: boolean
      slogun?: string
      aboutUs?: string
    }) => {
      try {
        const response = await businessProfileRepo.updateProfile(data)
        // businessProfileInfo.value = response.data[0]
        // kpis.value = businessProfileInfo.value.BPKpi || []
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateBanner = async (formData: FormData) => {
      try {
        await businessProfileRepo.updateBanner(formData)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const getBenefits = async () => {
      try {
        const response = await businessProfileRepo.getBenefits()
        allBenefits.value = response.data
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const createBenefit = async (benefit: CreateBenefitPayload) => {
      try {
        await businessProfileRepo.createBenefit(benefit)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateBenefit = async (benefit: UpdateBenefitPayload) => {
      try {
        await businessProfileRepo.updateBenefit(benefit)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const KPICreate = async (kpi: CreateKpiPayload) => {
      try {
        await businessProfileRepo.KPICreate(kpi)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const KPIUpdate = async (kpi: UpdateKpiPayload) => {
      try {
        await businessProfileRepo.KPIUpdate(kpi)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateTeam = async (member: UpdateTeamPayload) => {
      try {
        await businessProfileRepo.updateTeam(member)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const createSocials = async (social: CreateSocialPayload) => {
      try {
        await businessProfileRepo.createSocials(social)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const updateSocials = async (social: CreateSocialPayload) => {
      try {
        await businessProfileRepo.updateSocials(social)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const uploadInsideMedia = async (inside: { slNo: number; formData: FormData }) => {
      try {
        await businessProfileRepo.uploadInsideMedia(inside)
      } catch (e) {
        if (isAxiosError(e)) {
          const message = e?.response?.data
          console.error(message)
          showError({ message })
          throw e
        }
      }
    }

    const deleteInsideMedia = async (inside: { slNo: number; _id: { $oid: string } }) => {
      try {
        await businessProfileRepo.deleteInsideMedia(inside)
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
      businessProfileInfo,
      allBenefits,
      selectedBenefits,
      businessProfilePublic,
      kpis,
      team,
      socials,
      inside,
      getProfile,
      generateAboutus,
      getPublicProfile,
      createProfile,
      updateProfile,
      updateBanner,
      updateTeam,
      getBenefits,
      createBenefit,
      updateBenefit,
      KPICreate,
      KPIUpdate,
      createSocials,
      updateSocials,
      uploadInsideMedia,
      deleteInsideMedia,
    }
  },
  {
    persist: true,
  },
)
