import dayjs from 'dayjs'
import type { AdminCompanyUserRow, AdminProductRow } from '~/ts/types/admin.types'

// Port of v1 company-mixins.js — shared data fetching for the admin
// company drill-down pages (users / products tabs).
export const useAdminCompany = () => {
  const adminStore = useAdminStore()
  const route = useRoute()

  const companyId = computed(() => String((route.params as { companyId?: string }).companyId))
  const users = ref<AdminCompanyUserRow[]>([])
  const products = ref<AdminProductRow[]>([])

  const getUsersByCompanyId = async () => {
    const response = await adminStore.getRecruitersByCompany(companyId.value)
    if (!response) return users.value
    users.value = response.map((rec: any) => ({
      id: rec.users._id.$oid,
      name: `${rec.users.firstName} ${rec.users.lastName}`,
      email: rec.recruiterEmail,
      role: rec.recruiterRole,
      activated: rec.users.isActive ? 'Yes' : 'No',
      registrationDate: dayjs(rec.users.createdDate.$date).format('DD-MM-YYYY'),
    }))
    return users.value
  }

  const getProductsByCompanyId = async () => {
    const response = await adminStore.getProductsByCompany(companyId.value)
    if (!response) return products.value
    // The response may contain more than one primary array — flatten them
    let res: any[] = []
    response.forEach((r: any[]) => {
      res = [...res, ...r]
    })

    products.value = res.map((r: any, index: number) => {
      const isJobAd = r.mainProduct === 'Job Advertisement'
      const publishedDate = isJobAd ? r.JobAd[0].publishDate.$date : r.JobCode[0].publishDate.$date
      const runtime = r.runTime
      return {
        sr: index + 1,
        bookingId: r.bookingId,
        bookingDate: dayjs(r.bookingDate.$date).format('DD-MM-YYYY'),
        productType: r.mainProduct,
        runtime,
        isActive: r.isActive ? 'Active' : 'Inactive',
        leftRuntime: getRemainingRuntime(publishedDate, runtime),
        views: isJobAd ? r.JobAd[0].jobAdViewCount : r.JobCode[0].qr_count,
        applicants: isJobAd ? r.JobAd[0].candidate_count : r.JobCode[0].candidate_count,
      }
    })
    return products.value
  }

  return { companyId, users, products, getUsersByCompanyId, getProductsByCompanyId }
}
