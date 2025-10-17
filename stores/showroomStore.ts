import { isAxiosError } from 'axios'
import { showroomRepository } from '~/repository/showroom'
import type {
  BookingPayload,
  CandidateProfile,
  LinkInfo,
  RecruiterCompanyInfo,
  RequestAccessPayload,
  Showroom,
  ShowroomPayload,
} from '~/ts/types/showroom.types'

export const useSRStore = defineStore('SRStore', () => {
  const { getList, createSR, removeSR, getSRInfo, bookCandidate, RequestCandidates } = showroomRepository()
  const { showWarning } = useMetruToast()
  const SRList = ref<Showroom[]>([])
  const SRInfo = ref<[...CandidateProfile[], RecruiterCompanyInfo, LinkInfo] | undefined>(undefined)
  const selectedSR = ref<Showroom | null>(null)

  const getSR = async () => {
    try {
      const res = await getList()
      SRList.value = res.data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const create = async (payload: ShowroomPayload) => {
    try {
      await createSR(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const deleteSR = async (id: string) => {
    try {
      await removeSR({ id })
      await getSR()
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const _getSRInfo = async (payload: { id: string; targetEmail?: string }) => {
    try {
      const res = await getSRInfo(payload)
      const data = Object.values(res.data) as any
      SRInfo.value = data
      return data
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)

        throw e
      }
    }
  }

  const _bookCandidate = async (payload: BookingPayload) => {
    try {
      await bookCandidate(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)
        showWarning({ message })
        throw e
      }
    }
  }

  const requestCandidates = async (payload: RequestAccessPayload) => {
    try {
      await RequestCandidates(payload)
    } catch (e) {
      if (isAxiosError(e)) {
        const message = e?.response?.data
        console.error(message)

        throw e
      }
    }
  }

  return {
    getSR,
    SRList,
    create,
    selectedSR,
    deleteSR,
    SRInfo,
    _getSRInfo,
    requestCandidates,
    _bookCandidate,
  }
})
