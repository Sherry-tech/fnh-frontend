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
      // Don't trust mainProduct to decide which sub-array carries the data:
      // a CI company's "JobAd +" product has mainProduct "Job Advertisement"
      // yet an empty JobAd array (applicants are tracked via the JobCode /
      // video-interview). Pick whichever array is actually populated.
      const jobAd = r.JobAd?.length ? r.JobAd[0] : null
      const jobCode = r.JobCode?.length ? r.JobCode[0] : null
      const source = jobAd ?? jobCode
      const runtime = r.runTime
      const publishedDate = source?.publishDate?.$date
      return {
        sr: index + 1,
        bookingId: r.bookingId,
        bookingDate: dayjs(r.bookingDate.$date).format('DD-MM-YYYY'),
        productType: r.mainProduct,
        runtime,
        isActive: r.isActive ? 'Active' : 'Inactive',
        leftRuntime: publishedDate ? getRemainingRuntime(publishedDate, runtime) : undefined,
        views: jobAd ? jobAd.jobAdViewCount : (jobCode?.qr_count ?? 0),
        applicants: jobAd ? jobAd.candidate_count : (jobCode?.candidate_count ?? 0),
      }
    })
    return products.value
  }

  return { companyId, users, products, getUsersByCompanyId, getProductsByCompanyId }
}
