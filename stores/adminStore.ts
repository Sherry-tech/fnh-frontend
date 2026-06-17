import { isAxiosError } from 'axios'
import { adminRepository } from '~/repository/admin'
import { bookingRepository } from '~/repository/booking'
import type {
  ActivateFeaturesPayload,
  AdminBookProductPayload,
  AdminCompanyInfo,
  AdminCompanyResponse,
  AdminUserResponse,
  AdminVoucherResponse,
  CreateVoucherPayload,
} from '~/ts/types/admin.types'
import type { Category, CreateProductPayload } from '~/ts/types/booking.types'

export const useAdminStore = defineStore('adminStore', () => {
  const adminRepo = adminRepository()
  const bookingRepo = bookingRepository()
  const { showWarning } = useMetruToast()

  const companyList = ref<AdminCompanyResponse[]>([])
  const selectedCompany = ref<{ companyId: string; companyName: string } | null>(null)
  const companyInfo = ref<AdminCompanyInfo | null>(null)

  const handleError = (e: unknown) => {
    if (isAxiosError(e)) {
      const message = typeof e?.response?.data === 'string' ? e.response.data : e.message
      console.error(message)
      showWarning({ message })
    }
    throw e
  }

  const getCompaniesList = async () => {
    try {
      const response = await adminRepo.getCompaniesList()
      companyList.value = response.data
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getCompanyInfoByCompanyId = async (companyId: string) => {
    try {
      const response = await adminRepo.getCompanyInfoByCompanyId(companyId)
      companyInfo.value = response.data
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getCandidatesList = async (): Promise<AdminUserResponse[] | undefined> => {
    try {
      const response = await adminRepo.getCandidatesList()
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getRecruitersList = async (): Promise<AdminUserResponse[] | undefined> => {
    try {
      const response = await adminRepo.getRecruitersList()
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getRecruitersByCompany = async (compId: string) => {
    try {
      const response = await adminRepo.getRecruitersByCompany(compId)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getProductsByCompany = async (compId: string) => {
    try {
      const response = await adminRepo.getProductsByCompany(compId)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getProducts = async () => {
    try {
      const response = await adminRepo.getProducts()
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getVouchers = async (): Promise<AdminVoucherResponse[] | undefined> => {
    try {
      const response = await adminRepo.getVouchers()
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const activateUserAccount = async (email: string) => {
    try {
      return await adminRepo.activateUserAccount({ activateEmail: email })
    } catch (e) {
      handleError(e)
    }
  }

  const deactivateUserAccount = async (email: string) => {
    try {
      return await adminRepo.deactivateUserAccount({ deactivateEmail: email })
    } catch (e) {
      handleError(e)
    }
  }

  const deleteUserAccount = async (email: string) => {
    try {
      return await adminRepo.deleteUserAccount({ deleteEmail: email })
    } catch (e) {
      handleError(e)
    }
  }

  const activateCompany = async (companyId: string) => {
    try {
      return await adminRepo.activateCompany({ companyId })
    } catch (e) {
      handleError(e)
    }
  }

  const activateCIFeatures = async (payload: ActivateFeaturesPayload) => {
    try {
      return await adminRepo.activateCIFeatures(payload)
    } catch (e) {
      handleError(e)
    }
  }

  const deleteApplicant = async (payload: Record<string, unknown>) => {
    try {
      const response = await adminRepo.deleteApplicant(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const getAppliedListByProduct = async (payload: { bookingId: string; companyId: string }) => {
    try {
      const response = await adminRepo.getAppliedListByProduct(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const createProduct = async (payload: AdminBookProductPayload) => {
    try {
      // Same endpoint the recruiter-side booking flow uses (v1 API)
      const response = await bookingRepo.createProduct(payload as unknown as CreateProductPayload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  // CI companies organise products into categories (shared booking API, v1).
  const getCategoryList = async (companyId: string): Promise<Category[] | undefined> => {
    try {
      const response = await bookingRepo.getCategoryList(companyId)
      return response.data as Category[]
    } catch (e) {
      handleError(e)
    }
  }

  const createCategory = async (payload: { categoryName: string; companyId: string }) => {
    try {
      const response = await bookingRepo.createCategory(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const bookCandidateDossier = async (payload: AdminBookProductPayload) => {
    try {
      const response = await adminRepo.bookCandidateDossier(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const createVoucher = async (payload: CreateVoucherPayload) => {
    try {
      const response = await adminRepo.createVoucher(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const deleteVoucher = async (voucherCode: string) => {
    try {
      const response = await adminRepo.deleteVoucher({ voucherCode })
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const closeupUpload = async (formData: FormData) => {
    try {
      const response = await adminRepo.closeupUpload(formData)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const closeupUploadSinglePage = async (formData: FormData) => {
    try {
      const response = await adminRepo.closeupUploadSinglePage(formData)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const closeupDelete = async (payload: Record<string, unknown>) => {
    try {
      const response = await adminRepo.closeupDelete(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const closeupDeleteSinglePage = async (payload: Record<string, unknown>) => {
    try {
      const response = await adminRepo.closeupDeleteSinglePage(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const upgradeCloseup = async (payload: { upgradeDone: boolean; candidateEmail: string }) => {
    try {
      const response = await adminRepo.upgradeCloseup(payload)
      return response.data
    } catch (e) {
      handleError(e)
    }
  }

  const selectCompany = (company: { companyId: string; companyName: string } | null) => {
    selectedCompany.value = company
  }

  return {
    companyList,
    selectedCompany,
    companyInfo,
    getCompaniesList,
    getCompanyInfoByCompanyId,
    getCandidatesList,
    getRecruitersList,
    getRecruitersByCompany,
    getProductsByCompany,
    getProducts,
    getVouchers,
    activateUserAccount,
    deactivateUserAccount,
    deleteUserAccount,
    activateCompany,
    activateCIFeatures,
    deleteApplicant,
    getAppliedListByProduct,
    createProduct,
    getCategoryList,
    createCategory,
    bookCandidateDossier,
    createVoucher,
    deleteVoucher,
    closeupUpload,
    closeupUploadSinglePage,
    closeupDelete,
    closeupDeleteSinglePage,
    upgradeCloseup,
    selectCompany,
  }
})
