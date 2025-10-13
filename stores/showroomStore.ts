import { isAxiosError } from 'axios'
import { showroomRepository } from '~/repository/showroom'
import type { Showroom, ShowroomPayload } from '~/ts/types/showroom.types'

export const useSRStore = defineStore('SRStore', () => {
  const { getList, createSR } = showroomRepository()
  const { showWarning } = useMetruToast()
  const SRList = ref<Showroom[]>([])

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

  return {
    getSR,
    SRList,
    create,
  }
})
