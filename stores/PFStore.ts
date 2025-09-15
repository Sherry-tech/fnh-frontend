import { PFRepository } from '~/repository/progressflow'
import type { PFlist, reorderPayload, updatePayload } from '~/ts/types/progressflow.types'

export const usePFStore = defineStore('PFStore', () => {
  const { getList, reorder, update, create } = PFRepository()
  const pfList = ref<PFlist>([])

  const getPFList = async () => {
    const res = await getList()
    pfList.value = res.data
  }

  const reorderPF = async (payload: reorderPayload) => {
    await reorder(payload)
  }

  const updatePF = async (payload: updatePayload) => {
    await update(payload)
  }

  const createPF = async (payload: { pfTitle: string }) => {
    await create(payload)
  }

  return {
    pfList,
    getPFList,
    reorderPF,
    updatePF,
    createPF,
  }
})
