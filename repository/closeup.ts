import type { Closeup, CloseupWatchTime, PaypalResource } from '~/ts/types/closeup.types'

export const closeupRepository = ({ $apiV2 } = useNuxtApp()) => ({
  upgradeCloseup(data: { upgradeCount: number; candidateEmail: string }) {
    return $apiV2<Closeup>({
      method: 'POST',
      url: '/closeup/candidate/upload',
      data,
    })
  },
  adminUpgradeCloseup(data: { upgradeDone: boolean; candidateEmail: string }) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/admin/upload',
      data,
    })
  },
  CUDelete(data: Record<string, unknown>) {
    return $apiV2({
      method: 'POST',
      data: data,
      url: '/closeup/candidate/delete',
    })
  },
  CUUpload(data: Record<string, unknown>) {
    return $apiV2<Closeup>({
      method: 'POST',
      url: '/closeup/candidate/upload',
      data: objectToFormData(data),
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updateWatchTime(data: Record<string, unknown>) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/candidate/time/tracking',
      data: data,
    })
  },
  evaluatePrecire(data: string) {
    return $apiV2({
      method: 'POST',
      url: '/closeup/candidate/evaluation',
      data: data,
    })
  },
  updateCandidateCloseupCount(data: Record<string, unknown>) {
    return $apiV2({
      method: 'GET',
      url: `/profile/candidate/findbyid?candidate_id=${data.id}&closeup=true`,
    })
  },
  getCloseupWatchTime(email: string) {
    return $apiV2<CloseupWatchTime[]>({
      method: 'GET',
      url: `/closeup/candidate/view/time?candidateEmail=${email}`,
    })
  },
  createPayPalResource(data: Record<string, unknown>) {
    return $apiV2<PaypalResource>({
      method: 'POST',
      url: '/closeup/candidate/shop/createpayment',
      data: data,
    })
  },
  updatePaypalPayment(data: Record<string, unknown>) {
    return $apiV2<PaypalResource>({
      method: 'POST',
      url: '/closeup/candidate/shop/updatepayment',
      data: data,
    })
  },
  executePaypalPayment(data: Record<string, unknown>) {
    return $apiV2<PaypalResource>({
      method: 'POST',
      url: '/closeup/candidate/shop/executepayment',
      data: data,
    })
  },
  verifyVoucher(code: string) {
    return $apiV2({
      method: 'GET',
      url: `/closeup/candidate/shop/voucher?voucherCode=${code}`,
    })
  },
})
