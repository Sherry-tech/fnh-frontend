import type {
  Benefit,
  BusinessProfile,
  BusinessProfilePublic,
  CreateBenefitPayload,
  CreateKpiPayload,
  CreateSocialPayload,
  UpdateBenefitPayload,
  UpdateKpiPayload,
  UpdateTeamPayload,
} from '~/ts/types/businessProfile.types'

export const businessProfileRepository = ({ $api, $apiV3 } = useNuxtApp()) => ({
  getProfile() {
    return $api<BusinessProfile[]>({
      method: 'GET',
      url: '/business/profile/all',
    })
  },

  getBenefits() {
    return $api<Benefit[]>({
      method: 'GET',
      url: `/business/profile/benfit/link/en/list`,
    })
  },

  createProfile(data: { aboutUs: string }) {
    return $api({
      method: 'POST',
      url: `/business/profile/create`,
      data,
    })
  },

  sendEmail(data: any) {
    return $api({
      method: 'POST',
      url: `/business/profile/candidate/email`,
      data,
    })
  },

  updateProfile(data: { published: boolean; deleteBanner?: boolean; slogun?: string; aboutUs?: string }) {
    return $api<BusinessProfile[]>({
      method: 'POST',
      url: `/business/profile/update`,
      data,
    })
  },

  updateBanner(data: FormData) {
    return $api({
      method: 'POST',
      url: `/business/profile/update`,
      data,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  createBenefit(data: CreateBenefitPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/benefits/create`,
      data,
    })
  },

  updateBenefit(data: UpdateBenefitPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/benefits/update`,
      data,
    })
  },

  updateTeam(data: UpdateTeamPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/team/update`,
      data,
    })
  },

  KPICreate(data: CreateKpiPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/kpi/create`,
      data,
    })
  },

  KPIUpdate(data: UpdateKpiPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/kpi/update`,
      data,
    })
  },

  createSocials(data: CreateSocialPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/social/create`,
      data,
    })
  },

  updateSocials(data: CreateSocialPayload) {
    return $api({
      method: 'POST',
      url: `/business/profile/social/update`,
      data,
    })
  },

  uploadInsideMedia(data: { slNo: number; formData: FormData }) {
    return $api({
      method: 'POST',
      url: `/business/profile/inside/create?slNo=${data.slNo}&published=true`,
      data: data.formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  deleteInsideMedia(data: { slNo: number; _id: { $oid: string } }) {
    return $api({
      method: 'POST',
      url: `/business/profile/inside/update?slNo=${data.slNo}&published=true&deleteInside=true&insideId=${data._id.$oid}`,
      data,
    })
  },

  getPublicProfile(data: { companyId: string; noAuth?: boolean }) {
    return $api<[BusinessProfilePublic]>({
      method: 'GET',
      url: `/v1/profile/candidate/business/profile?companyId=${data.companyId}${data.noAuth ? '&noauth=true' : ''}`,
    })
  },

  generateAboutus(data: { url: string }) {
    return $apiV3({
      method: 'POST',
      url: `/ai/bp/about-us`,
      data,
    })
  },
})
