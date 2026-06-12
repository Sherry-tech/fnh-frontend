import type {
  ActivateFeaturesPayload,
  AdminBookProductPayload,
  AdminCompanyInfo,
  AdminCompanyResponse,
  AdminUserResponse,
  AdminVoucherResponse,
  CreateVoucherPayload,
} from '~/ts/types/admin.types'

// All admin-panel endpoints live on the v2 API (same as v1's BASE_API_URL_V2),
// except createProduct which is exposed by bookingRepository on v1.
export const adminRepository = ({ $apiV2 } = useNuxtApp()) => ({
  getCompanyInfoByCompanyId(companyId: string) {
    return $apiV2<AdminCompanyInfo>({
      method: 'GET',
      url: `/admin/companyinfo?companyId=${companyId}`,
    })
  },
  getCompaniesList() {
    return $apiV2<AdminCompanyResponse[]>({
      method: 'GET',
      url: '/admin/companylist',
    })
  },
  getCandidatesList() {
    return $apiV2<AdminUserResponse[]>({
      method: 'GET',
      url: '/admin/candidatelist',
    })
  },
  getRecruitersList() {
    return $apiV2<AdminUserResponse[]>({
      method: 'GET',
      url: '/admin/recruiterlist',
    })
  },
  getRecruitersByCompany(compId: string) {
    return $apiV2({
      method: 'GET',
      url: `/admin/recruiterbycompany?compId=${compId}`,
    })
  },
  getProductsByCompany(compId: string) {
    return $apiV2({
      method: 'GET',
      url: `/admin/listallproduct?compId=${compId}`,
    })
  },
  getProducts() {
    return $apiV2({
      method: 'GET',
      url: '/admin/listallproduct',
    })
  },
  getVouchers() {
    return $apiV2<AdminVoucherResponse[]>({
      method: 'GET',
      url: '/closeup/admin/list/voucher',
    })
  },
  activateUserAccount(data: { activateEmail: string }) {
    return $apiV2({
      method: 'POST',
      url: '/admin/activateaccount',
      data,
    })
  },
  deactivateUserAccount(data: { deactivateEmail: string }) {
    return $apiV2({
      method: 'POST',
      url: '/admin/deactivateaccount',
      data,
    })
  },
  deleteUserAccount(data: { deleteEmail: string }) {
    return $apiV2({
      method: 'POST',
      url: '/admin/deleteaccount',
      data,
    })
  },
  activateCompany(data: { companyId: string }) {
    return $apiV2({
      method: 'POST',
      url: '/admin/activatecompany',
      data,
    })
  },
  activateCIFeatures(data: ActivateFeaturesPayload) {
    return $apiV2({
      method: 'POST',
      url: '/admin/company/misc/update',
      data,
    })
  },
  deleteCompany(data: { deleteCompId: string }) {
    return $apiV2({
      method: 'POST',
      url: '/admin/deletecompany',
      data,
    })
  },
  deleteApplicant(data: Record<string, unknown>) {
    return $apiV2({
      method: 'POST',
      url: '/jobcode/admin/delete/applicant',
      data,
    })
  },
  getAppliedListByProduct(data: { bookingId: string; companyId: string }) {
    return $apiV2({
      method: 'GET',
      url: `/admin/bybookingid/appliedlist?bookingId=${data.bookingId}&compId=${data.companyId}`,
    })
  },
  getCandidateUploadedVideos(data: { bookingId: string; candidateEmail: string }) {
    return $apiV2({
      method: 'GET',
      url: `/admin/bybookingid/candidatevideos?bookingId=${data.bookingId}&candidateEmail=${data.candidateEmail}`,
    })
  },
  uploadInterview(data: { companyId: string; formData: FormData }) {
    return $apiV2({
      method: 'POST',
      url: `/jobcode/admin/upload/interview?id=${data.companyId}`,
      data: data.formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  bookCandidateDossier(data: AdminBookProductPayload) {
    return $apiV2({
      method: 'POST',
      url: '/admin/dossier/update',
      data,
    })
  },
  createVoucher(data: CreateVoucherPayload) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/create/voucher',
      data,
    })
  },
  deleteVoucher(data: { voucherCode: string }) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/delete/voucher',
      data,
    })
  },
  // Close-up document management (multipart uploads keyed by candidateEmail)
  closeupUpload(formData: FormData) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/upload',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  closeupUploadSinglePage(formData: FormData) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/upload/pages',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  closeupDelete(data: Record<string, unknown>) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/delete',
      data,
    })
  },
  closeupDeleteSinglePage(data: Record<string, unknown>) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/delete/pages',
      data,
    })
  },
  upgradeCloseup(data: { upgradeDone: boolean; candidateEmail: string }) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/upload',
      data,
    })
  },
})
